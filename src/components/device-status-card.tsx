import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Info, Laptop, Smartphone } from 'lucide-react';
import { OnlineBadge } from '@/components/online-badge';
import { formatDate } from '@/lib/dateFormatter';
import { extractRegisteredDevices } from '@/lib/subscriptionData';
import type { UserInfo } from '@/types/user';

interface DeviceStatusCardProps {
  user: UserInfo;
  locale: string;
}

export const DeviceStatusCard = memo(function DeviceStatusCard({ user, locale }: DeviceStatusCardProps) {
  const { t } = useTranslation();
  const registeredDevices = useMemo(() => extractRegisteredDevices(user), [user]);

  return (
    <section
      className="pro-devices-card"
      data-zomorod-devices
      aria-labelledby="pro-devices-heading"
    >
      <div className="pro-devices-header">
        <div className="pro-devices-title">
          <span className="pro-devices-icon" aria-hidden="true">
            <Laptop className="size-4" />
          </span>
          <div>
            <h2 id="pro-devices-heading">{t('devices.title')}</h2>
            <p>{t('devices.subtitle')}</p>
          </div>
        </div>
        <span className="pro-devices-badge">
          {registeredDevices.length > 0
            ? t('devices.registeredCount', { count: registeredDevices.length })
            : t('devices.unavailableBadge')}
        </span>
      </div>

      <div className="pro-devices-activity">
        <div className="pro-devices-activity-label">
          <span>{t('devices.accountActivity')}</span>
          <OnlineBadge lastOnline={user.online_at} showText />
        </div>
        <strong dir="ltr">
          {user.online_at ? formatDate(user.online_at, locale) : t('notConnectedYet')}
        </strong>
      </div>

      {registeredDevices.length > 0 ? (
        <ul className="pro-devices-list" aria-label={t('devices.registeredLabel')}>
          {registeredDevices.map((device) => (
            <li key={device.id} className="pro-device-row">
              <span className="pro-device-row-icon" aria-hidden="true">
                <Smartphone className="size-4" />
              </span>
              <div className="pro-device-row-meta">
                <strong><bdi>{device.label}</bdi></strong>
                {device.platform && <span><bdi>{device.platform}</bdi></span>}
              </div>
              <span className="pro-device-row-seen" dir="ltr">
                {device.last_seen ? formatDate(device.last_seen, locale) : t('devices.registeredTag')}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="pro-devices-unavailable" role="note">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          <div>
            <strong>{t('devices.unavailableTitle')}</strong>
            <p>{t('devices.unavailableBody')}</p>
          </div>
        </div>
      )}
    </section>
  );
});
