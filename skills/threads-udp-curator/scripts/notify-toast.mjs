const [rawTitle, rawMessage] = process.argv.slice(2);
if (!rawTitle || !rawMessage) {
  console.log('Usage: node notify-toast.mjs "<title>" "<message>"');
  process.exit(0);
}

import { execFileSync } from 'child_process';

const escapeXml = (s) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "''");

const safeTitle = escapeXml(rawTitle.slice(0, 100));
const safeMsg = escapeXml(rawMessage.slice(0, 220));

const psScript = `
$ErrorActionPreference = 'Stop'
try {
  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
  $xml = New-Object Windows.Data.Xml.Dom.XmlDocument
  $xml.LoadXml('<toast><visual><binding template="ToastGeneric"><text>${safeTitle}</text><text>${safeMsg}</text></binding></visual></toast>')
  $toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe').Show($toast)
} catch {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $notify = New-Object System.Windows.Forms.NotifyIcon
  $notify.Icon = [System.Drawing.SystemIcons]::Information
  $notify.Visible = $true
  $notify.ShowBalloonTip(5000, '${safeTitle}', '${safeMsg}', [System.Windows.Forms.ToolTipIcon]::Info)
  Start-Sleep -Milliseconds 1500
  $notify.Dispose()
}
`;

try {
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psScript], {
    stdio: 'pipe',
    timeout: 10000,
  });
  console.log('Desktop notification sent successfully.');
} catch (err) {
  console.log('Notification fallback completed:', err.message);
}
