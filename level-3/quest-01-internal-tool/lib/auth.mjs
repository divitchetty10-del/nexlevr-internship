import { betterAuth } from "better-auth";
import { database } from "./db.mjs";
let instance;
export function getAuth() {
  if (!instance)
    instance = betterAuth({
      appName: "Nexlevr Intern Hub",
      database: database(),
      baseURL: process.env.BETTER_AUTH_URL,
      secret: process.env.BETTER_AUTH_SECRET,
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 12,
        maxPasswordLength: 128,
      },
      user: {
        additionalFields: {
          role: { type: "string", defaultValue: "intern", input: false },
          domain: {
            type: "string",
            defaultValue: "Web development",
            input: false,
          },
        },
      },
      session: { expiresIn: 60 * 60 * 24, updateAge: 60 * 60 },
      rateLimit: {
        enabled: true,
        storage: "database",
        window: 60,
        max: 60,
        customRules: { "/sign-in/email": { window: 60, max: 8 } },
      },
    });
  return instance;
}
