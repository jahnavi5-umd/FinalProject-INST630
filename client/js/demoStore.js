/**
 * Standalone Demo Store (Model layer for VS Code Live Server / static hosting).
 * Loads initial data from ./data/seed.json via fetch + async/await and persists
 * users, organizations, events, RSVPs, and bookmarks in localStorage so the full
 * application works without a running backend server or console 404 errors.
 */

const STORAGE_KEY = "terplink_demo_db_v1";
const ALLOWED_DOMAIN = "umd.edu";
const ADMIN_EMAILS = new Set(["jahnavi5@umd.edu", "jahnavi5@terpmail.umd.edu"]);

export class DemoApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function isAllowedUmdEmail(email) {
  if (typeof email !== "string") return false;
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.lastIndexOf("@");
  if (at < 1) return false;
  const local = trimmed.slice(0, at);
  const host = trimmed.slice(at + 1);
  if (!/^[a-z0-9._+-]+$/.test(local)) return false;
  return host === ALLOWED_DOMAIN || host.endsWith(`.${ALLOWED_DOMAIN}`);
}

function makePassCode(eventId, userId) {
  const raw = `${eventId}-${userId}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h = Math.imul(h ^ raw.charCodeAt(i), 16777619);
  }
  const code = Math.abs(h).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `TL-${code}`;
}

function stampTodayIso(hours, minutes = 0) {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

function buildDefaultUsers() {
  return [
    {
      id: "user-admin-jahnavi",
      email: "jahnavi5@umd.edu",
      name: "Jahnavi Sharma",
      givenName: "Jahnavi",
      initials: "JS",
      picture: null,
      role: "admin",
      isAdmin: true,
      savedEvents: ["evt-terps-after-dark", "evt-cultural-night"],
      rsvps: [{ eventId: "evt-movie-night", passCode: "TL-MOV418" }],
      followedOrgs: ["org-see", "org-robotics", "org-music"],
    },
    {
      id: "user-student-alex",
      email: "alex.terp@terpmail.umd.edu",
      name: "Alex Rivera",
      givenName: "Alex",
      initials: "AR",
      picture: null,
      role: "student",
      isAdmin: false,
      savedEvents: ["evt-terps-after-dark"],
      rsvps: [],
      followedOrgs: ["org-see"],
    },
  ];
}

let cachedDb = null;

function saveDb(db) {
  cachedDb = db;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* ignore quota or private-mode errors */
  }
}

async function loadDb() {
  if (cachedDb) return cachedDb;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.events) && Array.isArray(parsed.organizations)) {
        cachedDb = parsed;
        return cachedDb;
      }
    }
  } catch {
    /* corrupted localStorage — re-seed from JSON */
  }

  const res = await fetch("./data/seed.json");
  if (!res.ok) {
    throw new DemoApiError("Could not load sample campus data (./data/seed.json).", 500);
  }
  const seed = await res.json();
  const events = (seed.events || []).map((ev) => {
    if (ev.isToday) {
      return {
        ...ev,
        startsAt: stampTodayIso(18, 0),
        endsAt: stampTodayIso(20, 0),
      };
    }
    return ev;
  });

  const db = {
    organizations: seed.organizations || [],
    events,
    users: buildDefaultUsers(),
    currentUserId: null,
  };
  saveDb(db);
  return db;
}

export async function resetDemoData() {
  cachedDb = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  return loadDb();
}

function getCurrentUser(db) {
  if (!db.currentUserId) return null;
  return db.users.find((u) => u.id === db.currentUserId) || null;
}

function requireUser(db) {
  const user = getCurrentUser(db);
  if (!user) throw new DemoApiError("Please sign in to continue.", 401);
  return user;
}

function decorateOrg(org, user) {
  const isAdmin = Boolean(user?.isAdmin || user?.role === "admin");
  return {
    ...org,
    canManage: Boolean(user && (isAdmin || org.createdBy === user.id)),
  };
}

function decorateEvent(ev, user, orgs) {
  const isAdmin = Boolean(user?.isAdmin || user?.role === "admin");
  const ownsOrg = orgs.some((o) => o.id === ev.organizationId && o.createdBy === user?.id);
  return {
    ...ev,
    canManage: Boolean(user && (isAdmin || ev.createdBy === user.id || ownsOrg)),
  };
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function handleDemoRequest(method, url, body = {}) {
  const db = await loadDb();
  const path = url.split("?")[0];

  // ---- Auth ----
  if (method === "GET" && path === "/auth/config") {
    return {
      googleClientId: null,
      allowedDomain: ALLOWED_DOMAIN,
      adminEmail: "jahnavi5@umd.edu",
      demoMode: true,
    };
  }

  if (method === "GET" && path === "/auth/me") {
    return { user: getCurrentUser(db) };
  }

  if (method === "POST" && path === "/auth/demo") {
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    if (!email || !email.includes("@")) {
      throw new DemoApiError("Please enter a valid University of Maryland email address.", 400);
    }
    if (!isAllowedUmdEmail(email)) {
      throw new DemoApiError(
        "Access restricted: only University of Maryland (@umd.edu or @terpmail.umd.edu) accounts can sign in.",
        403,
      );
    }
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      const localPart = email.split("@")[0];
      const fallbackName = localPart
        .split(/[._-]+/)
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ");
      const name = String(body.name || fallbackName || "UMD Student")
        .trim()
        .slice(0, 80);
      const parts = name.split(/\s+/);
      const initials = (parts[0]?.[0] || "T") + (parts[1]?.[0] || parts[0]?.[1] || "");
      const isAdmin = ADMIN_EMAILS.has(email);
      user = {
        id: createId("user"),
        email,
        name,
        givenName: parts[0] || "Terp",
        initials: initials.toUpperCase(),
        picture: null,
        role: isAdmin ? "admin" : "student",
        isAdmin,
        savedEvents: ["evt-terps-after-dark"],
        rsvps: [],
        followedOrgs: [],
      };
      db.users.push(user);
    }
    db.currentUserId = user.id;
    saveDb(db);
    return { user };
  }

  if (method === "POST" && (path === "/auth/logout" || path === "/auth/logout-all")) {
    db.currentUserId = null;
    saveDb(db);
    return { ok: true };
  }

  // ---- Events ----
  if (method === "GET" && path === "/events") {
    const user = requireUser(db);
    return {
      events: db.events.map((ev) => decorateEvent(ev, user, db.organizations)),
    };
  }

  if (method === "POST" && path === "/events") {
    const user = requireUser(db);
    const org = db.organizations.find((o) => o.id === body.organizationId);
    if (!org) throw new DemoApiError("Please choose an approved host organization.", 400);
    if (!body.title || String(body.title).trim().length < 2) {
      throw new DemoApiError("Event title must be at least 2 characters.", 400);
    }
    const wantFeatured = Boolean(body.featured && user.isAdmin);
    if (wantFeatured) {
      db.events.forEach((ev) => {
        ev.featured = false;
      });
    }
    const created = {
      id: createId("evt"),
      organizationId: org.id,
      org: org.name,
      title: String(body.title).trim().slice(0, 140),
      category: body.category || "Social",
      startsAt: body.startsAt,
      endsAt: body.endsAt || null,
      location: String(body.location || "")
        .trim()
        .slice(0, 140),
      note: String(body.note || "")
        .trim()
        .slice(0, 60),
      capacity: body.capacity ? Number(body.capacity) : null,
      attendees: 1,
      image: body.image || "./images/movie-night.jpg",
      description: String(body.description || "")
        .trim()
        .slice(0, 4000),
      featured: wantFeatured,
      featuredLabel: wantFeatured ? "FEATURED ON CAMPUS" : "",
      featuredHeadline: wantFeatured ? String(body.title).trim() : "",
      createdBy: user.id,
    };
    db.events.unshift(created);
    saveDb(db);
    return { event: decorateEvent(created, user, db.organizations) };
  }

  const eventMatch = path.match(/^\/events\/([^/]+)$/);
  if (eventMatch) {
    const user = requireUser(db);
    const eventId = decodeURIComponent(eventMatch[1]);
    const idx = db.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new DemoApiError("Event not found.", 404);
    const existing = db.events[idx];
    if (!decorateEvent(existing, user, db.organizations).canManage) {
      throw new DemoApiError("You do not have permission to modify this event.", 403);
    }
    if (method === "PUT") {
      const org = db.organizations.find((o) => o.id === body.organizationId);
      const wantFeatured = Boolean(body.featured && user.isAdmin);
      if (wantFeatured) {
        db.events.forEach((ev) => {
          ev.featured = false;
        });
      }
      const updated = {
        ...existing,
        organizationId: org ? org.id : existing.organizationId,
        org: org ? org.name : existing.org,
        title: String(body.title ?? existing.title)
          .trim()
          .slice(0, 140),
        category: body.category ?? existing.category,
        startsAt: body.startsAt ?? existing.startsAt,
        endsAt: body.endsAt !== undefined ? body.endsAt : existing.endsAt,
        location: String(body.location ?? existing.location)
          .trim()
          .slice(0, 140),
        note: String(body.note ?? existing.note)
          .trim()
          .slice(0, 60),
        capacity: body.capacity !== undefined ? body.capacity : existing.capacity,
        image: body.image || existing.image,
        description: String(body.description ?? existing.description)
          .trim()
          .slice(0, 4000),
        ...(user.isAdmin ? { featured: wantFeatured } : {}),
      };
      db.events[idx] = updated;
      saveDb(db);
      return { event: decorateEvent(updated, user, db.organizations) };
    }
    if (method === "DELETE") {
      db.events.splice(idx, 1);
      db.users.forEach((u) => {
        u.savedEvents = (u.savedEvents || []).filter((id) => id !== eventId);
        u.rsvps = (u.rsvps || []).filter((r) => r.eventId !== eventId);
      });
      saveDb(db);
      return { ok: true, user };
    }
  }

  const rsvpMatch = path.match(/^\/events\/([^/]+)\/rsvp$/);
  if (rsvpMatch) {
    const user = requireUser(db);
    const eventId = decodeURIComponent(rsvpMatch[1]);
    const ev = db.events.find((e) => e.id === eventId);
    if (!ev) throw new DemoApiError("Event not found.", 404);
    if (method === "POST") {
      const existing = (user.rsvps || []).find((r) => r.eventId === eventId);
      if (existing) {
        return {
          passCode: existing.passCode,
          user,
          event: decorateEvent(ev, user, db.organizations),
        };
      }
      if (ev.capacity && ev.attendees >= ev.capacity) {
        throw new DemoApiError("This event has reached full capacity.", 409);
      }
      const passCode = makePassCode(eventId, user.id);
      user.rsvps = [...(user.rsvps || []), { eventId, passCode }];
      ev.attendees = (ev.attendees || 0) + 1;
      saveDb(db);
      return { passCode, user, event: decorateEvent(ev, user, db.organizations) };
    }
    if (method === "DELETE") {
      const had = (user.rsvps || []).some((r) => r.eventId === eventId);
      user.rsvps = (user.rsvps || []).filter((r) => r.eventId !== eventId);
      if (had) ev.attendees = Math.max(0, (ev.attendees || 1) - 1);
      saveDb(db);
      return { ok: true, user };
    }
  }

  const saveMatch = path.match(/^\/events\/([^/]+)\/save$/);
  if (saveMatch) {
    const user = requireUser(db);
    const eventId = decodeURIComponent(saveMatch[1]);
    if (method === "PUT") {
      if (!(user.savedEvents || []).includes(eventId)) {
        user.savedEvents = [...(user.savedEvents || []), eventId];
      }
    } else if (method === "DELETE") {
      user.savedEvents = (user.savedEvents || []).filter((id) => id !== eventId);
    }
    saveDb(db);
    return { user };
  }

  // ---- Organizations ----
  if (method === "GET" && path === "/organizations") {
    const user = requireUser(db);
    const approved = db.organizations
      .filter((o) => o.status === "approved")
      .map((o) => decorateOrg(o, user));
    const mine = db.organizations
      .filter((o) => o.createdBy === user.id)
      .map((o) => decorateOrg(o, user));
    const pendingCount = db.organizations.reduce(
      (sum, o) => sum + (o.status === "pending" ? 1 : 0),
      0,
    );
    return { organizations: approved, myOrganizations: mine, pendingCount };
  }

  if (method === "POST" && path === "/organizations") {
    const user = requireUser(db);
    const name = String(body.name || "")
      .trim()
      .slice(0, 140);
    if (name.length < 2) throw new DemoApiError("Organization name is too short.", 400);
    const created = {
      id: createId("org"),
      name,
      category: body.category || "Technology",
      color: body.color || "red",
      letter: name[0].toUpperCase(),
      description: String(body.description || "")
        .trim()
        .slice(0, 2000),
      members: 1,
      status: user.isAdmin ? "approved" : "pending",
      createdBy: user.id,
      createdByName: user.name,
      createdByEmail: user.email,
    };
    db.organizations.unshift(created);
    if (!user.followedOrgs.includes(created.id)) {
      user.followedOrgs = [...user.followedOrgs, created.id];
    }
    saveDb(db);
    return { organization: decorateOrg(created, user), user };
  }

  const orgMatch = path.match(/^\/organizations\/([^/]+)$/);
  if (orgMatch) {
    const user = requireUser(db);
    const orgId = decodeURIComponent(orgMatch[1]);
    const idx = db.organizations.findIndex((o) => o.id === orgId);
    if (idx === -1) throw new DemoApiError("Organization not found.", 404);
    const existing = db.organizations[idx];
    if (!decorateOrg(existing, user).canManage) {
      throw new DemoApiError("You do not have permission to modify this organization.", 403);
    }
    if (method === "PUT") {
      const name = String(body.name ?? existing.name)
        .trim()
        .slice(0, 140);
      const updated = {
        ...existing,
        name,
        letter: name[0]?.toUpperCase() || existing.letter,
        category: body.category ?? existing.category,
        color: body.color ?? existing.color,
        description: String(body.description ?? existing.description)
          .trim()
          .slice(0, 2000),
        status: existing.status === "rejected" && !user.isAdmin ? "pending" : existing.status,
      };
      db.organizations[idx] = updated;
      saveDb(db);
      return { organization: decorateOrg(updated, user) };
    }
    if (method === "DELETE") {
      db.organizations.splice(idx, 1);
      const removedEventIds = new Set(
        db.events.filter((e) => e.organizationId === orgId).map((e) => e.id),
      );
      db.events = db.events.filter((e) => e.organizationId !== orgId);
      db.users.forEach((u) => {
        u.followedOrgs = (u.followedOrgs || []).filter((id) => id !== orgId);
        u.savedEvents = (u.savedEvents || []).filter((id) => !removedEventIds.has(id));
        u.rsvps = (u.rsvps || []).filter((r) => !removedEventIds.has(r.eventId));
      });
      saveDb(db);
      return { ok: true, user };
    }
  }

  const followMatch = path.match(/^\/organizations\/([^/]+)\/follow$/);
  if (followMatch) {
    const user = requireUser(db);
    const orgId = decodeURIComponent(followMatch[1]);
    const org = db.organizations.find((o) => o.id === orgId);
    if (!org) throw new DemoApiError("Organization not found.", 404);
    const following = (user.followedOrgs || []).includes(orgId);
    if (method === "PUT" && !following) {
      user.followedOrgs = [...(user.followedOrgs || []), orgId];
      org.members = (org.members || 0) + 1;
    } else if (method === "DELETE" && following) {
      user.followedOrgs = (user.followedOrgs || []).filter((id) => id !== orgId);
      org.members = Math.max(0, (org.members || 1) - 1);
    }
    saveDb(db);
    return { user };
  }

  // ---- Admin ----
  if (method === "GET" && path === "/admin/overview") {
    const user = requireUser(db);
    if (!user.isAdmin) throw new DemoApiError("Admin access required.", 403);
    const orgCounts = db.organizations.reduce(
      (acc, o) => {
        if (o.status === "pending") acc.pending += 1;
        else if (o.status === "approved") acc.approved += 1;
        return acc;
      },
      { pending: 0, approved: 0 },
    );
    return {
      pendingOrganizations: db.organizations
        .filter((o) => o.status === "pending")
        .map((o) => decorateOrg(o, user)),
      organizations: db.organizations.map((o) => decorateOrg(o, user)),
      events: db.events.map((ev) => decorateEvent(ev, user, db.organizations)),
      stats: {
        pendingOrgs: orgCounts.pending,
        approvedOrgs: orgCounts.approved,
        totalEvents: db.events.length,
        totalUsers: db.users.length,
      },
    };
  }

  const adminOrgMatch = path.match(/^\/admin\/organizations\/([^/]+)\/(approve|reject)$/);
  if (adminOrgMatch && method === "POST") {
    const user = requireUser(db);
    if (!user.isAdmin) throw new DemoApiError("Admin access required.", 403);
    const orgId = decodeURIComponent(adminOrgMatch[1]);
    const action = adminOrgMatch[2];
    const org = db.organizations.find((o) => o.id === orgId);
    if (!org) throw new DemoApiError("Organization not found.", 404);
    if (action === "approve") {
      org.status = "approved";
      org.rejectionReason = "";
    } else {
      org.status = "rejected";
      org.rejectionReason = String(body.reason || "")
        .trim()
        .slice(0, 500);
    }
    saveDb(db);
    return { organization: decorateOrg(org, user) };
  }

  throw new DemoApiError(`Endpoint not implemented in demo mode: ${method} ${path}`, 404);
}
