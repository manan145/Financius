"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";
import { getAlertSettings, updateAlertSettings } from "@/actions/alert-settings";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const THRESHOLD_OPTIONS = [50, 60, 70, 80, 90, 95];
const FREQUENCY_OPTIONS = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

const formatDate = (value) => {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Never";
  return date.toLocaleDateString();
};

export function AlertControlCenter({ accounts, lastAlertSent }) {
  const [formState, setFormState] = useState({
    isEnabled: true,
    threshold: "80",
    frequency: "MONTHLY",
    accountId: "default",
  });
  const [hasLoaded, setHasLoaded] = useState(false);

  const {
    data: settingsResponse,
    loading: isLoadingSettings,
    fn: loadSettings,
    error: loadError,
  } = useFetch(getAlertSettings);

  const {
    data: saveResponse,
    loading: isSaving,
    fn: saveSettings,
    error: saveError,
  } = useFetch(updateAlertSettings);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (settingsResponse?.success) {
      const settings = settingsResponse.data;
      setFormState({
        isEnabled: settings.isEnabled ?? true,
        threshold: String(settings.threshold ?? 80),
        frequency: settings.frequency ?? "MONTHLY",
        accountId: settings.accountId ?? "default",
      });
      setHasLoaded(true);
    }
  }, [settingsResponse]);

  useEffect(() => {
    if (loadError) {
      toast.error(loadError.message || "Failed to load alert settings");
      setHasLoaded(true);
    }
  }, [loadError]);

  useEffect(() => {
    if (saveResponse?.success) {
      toast.success("Alert settings updated");
    }
  }, [saveResponse]);

  useEffect(() => {
    if (saveError) {
      toast.error(saveError.message || "Failed to update alert settings");
    }
  }, [saveError]);

  const accountOptions = useMemo(() => {
    const sorted = [...accounts].sort((a, b) => {
      if (a.isDefault) return -1;
      if (b.isDefault) return 1;
      return a.name.localeCompare(b.name);
    });
    return sorted;
  }, [accounts]);

  const handleSave = async () => {
    const payload = {
      isEnabled: formState.isEnabled,
      threshold: Number(formState.threshold),
      frequency: formState.frequency,
      accountId: formState.accountId === "default" ? null : formState.accountId,
    };

    await saveSettings(payload);
  };

  const isDisabled = isLoadingSettings || isSaving || !hasLoaded;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Alerts Control Center</CardTitle>
        <CardDescription>
          Manage how and when budget alerts are sent.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <p className="text-sm font-medium">Budget Alerts</p>
            <p className="text-xs text-muted-foreground">
              Last alert sent: {formatDate(lastAlertSent)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {formState.isEnabled ? "Enabled" : "Disabled"}
            </span>
            <Switch
              checked={formState.isEnabled}
              onCheckedChange={(value) =>
                setFormState((prev) => ({ ...prev, isEnabled: value }))
              }
              disabled={isDisabled}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <p className="text-sm font-medium">Alert Threshold</p>
            <Select
              value={formState.threshold}
              onValueChange={(value) =>
                setFormState((prev) => ({ ...prev, threshold: value }))
              }
              disabled={isDisabled || !formState.isEnabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select threshold" />
              </SelectTrigger>
              <SelectContent>
                {THRESHOLD_OPTIONS.map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value}% spent
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Get alerted once spending crosses this percentage.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Frequency</p>
            <Select
              value={formState.frequency}
              onValueChange={(value) =>
                setFormState((prev) => ({ ...prev, frequency: value }))
              }
              disabled={isDisabled || !formState.isEnabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Choose how often we can notify you after a threshold breach.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Account</p>
            <Select
              value={formState.accountId}
              onValueChange={(value) =>
                setFormState((prev) => ({ ...prev, accountId: value }))
              }
              disabled={isDisabled || !formState.isEnabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default account</SelectItem>
                {accountOptions.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Alerts use this account's spending data.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button onClick={handleSave} disabled={isDisabled}>
            {isSaving ? "Saving..." : "Save settings"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
