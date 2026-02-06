import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-5651a4e7/health", (c) => {
  return c.json({ status: "ok" });
});

// ============================================================================
// WORK ORDERS
// ============================================================================

// Get all work orders
app.get("/make-server-5651a4e7/work-orders", async (c) => {
  try {
    const workOrders = await kv.getByPrefix("workorder:");
    return c.json({ workOrders });
  } catch (error) {
    console.error("Error fetching work orders:", error);
    return c.json({ error: "Failed to fetch work orders" }, 500);
  }
});

// Create work order
app.post("/make-server-5651a4e7/work-orders", async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const workOrder = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      status: body.status || "scheduled",
    };
    await kv.set(`workorder:${id}`, workOrder);
    return c.json({ workOrder });
  } catch (error) {
    console.error("Error creating work order:", error);
    return c.json({ error: "Failed to create work order" }, 500);
  }
});

// Update work order
app.put("/make-server-5651a4e7/work-orders/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`workorder:${id}`);
    if (!existing) {
      return c.json({ error: "Work order not found" }, 404);
    }
    const workOrder = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`workorder:${id}`, workOrder);
    return c.json({ workOrder });
  } catch (error) {
    console.error("Error updating work order:", error);
    return c.json({ error: "Failed to update work order" }, 500);
  }
});

// ============================================================================
// TICKETS (NOC Alarms & Support)
// ============================================================================

// Get all tickets
app.get("/make-server-5651a4e7/tickets", async (c) => {
  try {
    const tickets = await kv.getByPrefix("ticket:");
    return c.json({ tickets });
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return c.json({ error: "Failed to fetch tickets" }, 500);
  }
});

// Create ticket
app.post("/make-server-5651a4e7/tickets", async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const ticket = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      status: body.status || "open",
      priority: body.priority || "medium",
    };
    await kv.set(`ticket:${id}`, ticket);
    return c.json({ ticket });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return c.json({ error: "Failed to create ticket" }, 500);
  }
});

// Update ticket
app.put("/make-server-5651a4e7/tickets/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`ticket:${id}`);
    if (!existing) {
      return c.json({ error: "Ticket not found" }, 404);
    }
    const ticket = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`ticket:${id}`, ticket);
    return c.json({ ticket });
  } catch (error) {
    console.error("Error updating ticket:", error);
    return c.json({ error: "Failed to update ticket" }, 500);
  }
});

// ============================================================================
// INVENTORY & PARTS
// ============================================================================

// Get all inventory items
app.get("/make-server-5651a4e7/inventory", async (c) => {
  try {
    const inventory = await kv.getByPrefix("inventory:");
    return c.json({ inventory });
  } catch (error) {
    console.error("Error fetching inventory:", error);
    return c.json({ error: "Failed to fetch inventory" }, 500);
  }
});

// Update inventory item
app.put("/make-server-5651a4e7/inventory/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`inventory:${id}`);
    if (!existing) {
      // Create new inventory item
      const item = {
        id,
        ...body,
        createdAt: new Date().toISOString(),
      };
      await kv.set(`inventory:${id}`, item);
      return c.json({ item });
    }
    const item = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`inventory:${id}`, item);
    return c.json({ item });
  } catch (error) {
    console.error("Error updating inventory:", error);
    return c.json({ error: "Failed to update inventory" }, 500);
  }
});

// ============================================================================
// TECHNICIANS
// ============================================================================

// Get all technicians
app.get("/make-server-5651a4e7/technicians", async (c) => {
  try {
    const technicians = await kv.getByPrefix("technician:");
    return c.json({ technicians });
  } catch (error) {
    console.error("Error fetching technicians:", error);
    return c.json({ error: "Failed to fetch technicians" }, 500);
  }
});

// Create or update technician
app.post("/make-server-5651a4e7/technicians", async (c) => {
  try {
    const body = await c.req.json();
    const id = body.id || crypto.randomUUID();
    const technician = {
      id,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`technician:${id}`, technician);
    return c.json({ technician });
  } catch (error) {
    console.error("Error creating/updating technician:", error);
    return c.json({ error: "Failed to create/update technician" }, 500);
  }
});

// ============================================================================
// SITE SURVEYS
// ============================================================================

// Get all site surveys
app.get("/make-server-5651a4e7/surveys", async (c) => {
  try {
    const surveys = await kv.getByPrefix("survey:");
    return c.json({ surveys });
  } catch (error) {
    console.error("Error fetching surveys:", error);
    return c.json({ error: "Failed to fetch surveys" }, 500);
  }
});

// Create site survey
app.post("/make-server-5651a4e7/surveys", async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const survey = {
      id,
      ...body,
      createdAt: new Date().toISOString(),
      status: body.status || "draft",
    };
    await kv.set(`survey:${id}`, survey);
    return c.json({ survey });
  } catch (error) {
    console.error("Error creating survey:", error);
    return c.json({ error: "Failed to create survey" }, 500);
  }
});

// Update site survey
app.put("/make-server-5651a4e7/surveys/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const existing = await kv.get(`survey:${id}`);
    if (!existing) {
      return c.json({ error: "Survey not found" }, 404);
    }
    const survey = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`survey:${id}`, survey);
    return c.json({ survey });
  } catch (error) {
    console.error("Error updating survey:", error);
    return c.json({ error: "Failed to update survey" }, 500);
  }
});

Deno.serve(app.fetch);