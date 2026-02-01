"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";

const DEFAULT_SETTINGS = {
  isEnabled: true,
  threshold: 80,
  frequency: "MONTHLY",
  accountId: null,
};

export async function getAlertSettings() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!db.alertSettings) {
    return { success: true, data: DEFAULT_SETTINGS };
  }

  const settings = await db.alertSettings.findUnique({
    where: { userId: user.id },
  });

  if (!settings) {
    return { success: true, data: DEFAULT_SETTINGS };
  }

  return {
    success: true,
    data: {
      isEnabled: settings.isEnabled,
      threshold: settings.threshold.toNumber(),
      frequency: settings.frequency,
      accountId: settings.accountId,
    },
  };
}

export async function updateAlertSettings(payload) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!db.alertSettings) {
    throw new Error("Alert settings are not available yet");
  }

  const isEnabled = Boolean(payload?.isEnabled);
  const threshold = Number(payload?.threshold ?? DEFAULT_SETTINGS.threshold);
  const frequency = payload?.frequency ?? DEFAULT_SETTINGS.frequency;
  const accountId = payload?.accountId ?? null;

  if (!Number.isFinite(threshold) || threshold <= 0 || threshold > 100) {
    throw new Error("Threshold must be between 1 and 100");
  }

  const allowedFrequencies = new Set(["DAILY", "WEEKLY", "MONTHLY"]);
  if (!allowedFrequencies.has(frequency)) {
    throw new Error("Invalid alert frequency");
  }

  const settings = await db.alertSettings.upsert({
    where: { userId: user.id },
    update: {
      isEnabled,
      threshold,
      frequency,
      accountId,
    },
    create: {
      userId: user.id,
      isEnabled,
      threshold,
      frequency,
      accountId,
    },
  });

  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      isEnabled: settings.isEnabled,
      threshold: settings.threshold.toNumber(),
      frequency: settings.frequency,
      accountId: settings.accountId,
    },
  };
}
