import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  callsign: text("callsign").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  avatarColor: text("avatar_color").notNull().default("#7D2AE8"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const folders = pgTable("folders", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#7D2AE8"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const designs = pgTable("designs", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  folderId: text("folder_id").references(() => folders.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  category: text("category").notNull().default("Carte QSL"),
  width: integer("width").notNull().default(1400),
  height: integer("height").notNull().default(900),
  unit: text("unit").notNull().default("mm"),
  pagesJson: jsonb("pages_json").notNull(),
  thumbnail: text("thumbnail"),
  isStarred: boolean("is_starred").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(true),
  shareSlug: text("share_slug").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const templates = pgTable("templates", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(),
  tags: jsonb("tags").notNull().default([]),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  unit: text("unit").notNull().default("px"),
  pagesJson: jsonb("pages_json").notNull(),
  thumbnail: text("thumbnail"),
  authorName: text("author_name").notNull().default("14SD006 Bruno"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isProUnlocked: boolean("is_pro_unlocked").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandKits = pgTable("brand_kits", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  colors: jsonb("colors").notNull(),
  fonts: jsonb("fonts").notNull(),
  logos: jsonb("logos").notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull().default(0),
  url: text("url").notNull(),
  fileData: text("file_data"),
  width: integer("width"),
  height: integer("height"),
  category: text("category").notNull().default("upload"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: text("id").primaryKey(),
  designId: text("design_id")
    .notNull()
    .references(() => designs.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  content: text("content").notNull(),
  pageIndex: integer("page_index").notNull().default(0),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  callsign: text("callsign").notNull().default(""),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
