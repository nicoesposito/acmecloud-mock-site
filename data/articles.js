// Deliberately shallow help content: real product areas, real-sounding titles,
// no search, no ordering. Article bodies are stubs. The point of this page in
// the demo is that a customer trying to self-serve here bounces off.

module.exports = [
  {
    slug: 'auth-access',
    title: 'Auth & Access',
    blurb: 'SSO, SCIM, API keys, roles, and session policies.',
    articles: [
      { slug: 'sso-saml-setup', title: 'Setting up SAML SSO with your identity provider' },
      { slug: 'scim-provisioning', title: 'Configuring SCIM user provisioning' },
      { slug: 'api-key-rotation', title: 'Rotating API keys without downtime' },
      { slug: 'role-based-access', title: 'Role-based access control: an overview' },
      { slug: 'session-timeouts', title: 'Configuring session timeouts and idle policies' },
      { slug: 'mfa-enforcement', title: 'Enforcing multi-factor authentication org-wide' },
      { slug: 'ip-allowlists', title: 'Restricting access with IP allowlists' },
      { slug: 'ldap-legacy', title: 'Legacy LDAP integration (deprecated)' },
    ],
  },
  {
    slug: 'billing',
    title: 'Billing & Subscriptions',
    blurb: 'Plans, invoices, seat management, and tax settings.',
    articles: [
      { slug: 'change-plan', title: 'Upgrading, downgrading, or cancelling your plan' },
      { slug: 'invoice-history', title: 'Where to find your invoice history' },
      { slug: 'seat-management', title: 'Adding and removing user seats' },
      { slug: 'tax-eu-vat', title: 'Adding your EU VAT number to invoices' },
      { slug: 'payment-methods', title: 'Supported payment methods by region' },
      { slug: 'proration', title: 'How mid-cycle proration is calculated' },
      { slug: 'annual-vs-monthly', title: 'Switching between annual and monthly billing' },
      { slug: 'refunds', title: 'Refund policy and how to request one' },
    ],
  },
  {
    slug: 'integrations',
    title: 'Integrations',
    blurb: 'Salesforce, HubSpot, Slack, webhooks, and the public API.',
    articles: [
      { slug: 'salesforce-sync', title: 'Connecting AcmeCloud to Salesforce' },
      { slug: 'hubspot-sync', title: 'Syncing contacts with HubSpot' },
      { slug: 'slack-alerts', title: 'Routing alerts into Slack channels' },
      { slug: 'webhooks-guide', title: 'Configuring outbound webhooks' },
      { slug: 'zapier', title: 'Using the Zapier integration' },
      { slug: 'rest-api-quickstart', title: 'REST API quickstart' },
      { slug: 'rate-limits', title: 'API rate limits and 429 handling' },
      { slug: 'oauth-app-registration', title: 'Registering an OAuth app' },
    ],
  },
  {
    slug: 'reporting',
    title: 'Reporting',
    blurb: 'Dashboards, exports, scheduled reports, and data retention.',
    articles: [
      { slug: 'custom-dashboards', title: 'Building custom dashboards' },
      { slug: 'csv-export', title: 'Exporting report data to CSV' },
      { slug: 'scheduled-email-reports', title: 'Scheduling reports by email' },
      { slug: 'data-retention', title: 'How long we retain report data' },
      { slug: 'timezone-handling', title: 'Report timezones and how they are resolved' },
      { slug: 'metric-definitions', title: 'Definitions for each standard metric' },
      { slug: 'slow-dashboards', title: 'Troubleshooting slow-loading dashboards' },
      { slug: 'embed-reports', title: 'Embedding reports in external tools' },
    ],
  },
];
