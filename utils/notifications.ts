import Constants from 'expo-constants';
import { EMI } from '@/types';

type NotificationsModule = typeof import('expo-notifications');

let notificationsModule: NotificationsModule | null | undefined;

async function getNotifications() {
  if (Constants.appOwnership === 'expo') {
    return null;
  }

  if (notificationsModule !== undefined) {
    return notificationsModule;
  }

  try {
    notificationsModule = await import('expo-notifications');
    notificationsModule.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    notificationsModule = null;
  }

  return notificationsModule;
}

export async function requestNotificationPermissions() {
  const Notifications = await getNotifications();
  if (!Notifications) return false;

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function sendOverspendingNotification() {
  const Notifications = await getNotifications();
  if (!Notifications || !(await requestNotificationPermissions())) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Saving goal crossed',
      body: 'Your latest expense pushed this month beyond your saving target.',
    },
    trigger: null,
  });
}

export async function scheduleDailyUsageReminder() {
  const Notifications = await getNotifications();
  if (!Notifications || !(await requestNotificationPermissions())) return;

  await Notifications.cancelScheduledNotificationAsync('daily-expense-reminder').catch(() => undefined);
  await Notifications.scheduleNotificationAsync({
    identifier: 'daily-expense-reminder',
    content: {
      title: "Log today's expenses",
      body: 'Add new spending while the details are fresh.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });
}

export async function scheduleEmiReminder(emi: EMI) {
  const Notifications = await getNotifications();
  if (!Notifications || !(await requestNotificationPermissions())) return;

  const due = new Date(emi.dueDate);
  due.setDate(due.getDate() - 1);
  due.setHours(9, 0, 0, 0);

  if (due.getTime() <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    identifier: `emi-${emi.id}`,
    content: {
      title: `${emi.name} EMI due soon`,
      body: `Your ${emi.name} EMI is due tomorrow.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: due,
    },
  });
}
