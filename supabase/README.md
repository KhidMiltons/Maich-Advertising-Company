# Hadash Vision backend

This folder contains the initial database design for the Hadash Vision operations platform.

## Provision the free Supabase workspace

1. Open https://supabase.com/dashboard/new.
2. Create a new organization named **Hadash Vision Technologies Ltd**.
3. Select **Personal** (if prompted) and the **Free – $0/month** plan.
4. Once the organization is created, create a project named **Hadash Vision** in **Europe West (Ireland)** (eu-west-1).
5. Choose a strong database password and keep it in your password manager. Do not commit it to GitHub or send it in chat.
6. Wait until the project status is healthy before applying the schema.

Supabase currently allows two active free projects across organizations owned/administered by the account. A separate Free organization is therefore the intended route while the existing organization has reached its project limit. Free projects can pause after one week of inactivity; this is a development and early testing arrangement, not the final always-on production tier.

## Apply the initial schema

Open the new project's SQL Editor and run the contents of schema.sql once, on this new empty project only. The schema creates the initial operational tables and enables Row Level Security on every public table.

The schema intentionally does not create a public admin signup or a self-service role escalation path. Admin privileges must be assigned through a trusted Supabase administrative workflow using app_metadata. Never use user-editable user_metadata to authorize admin access.

## Connect the Vite app

Copy the project URL and its **publishable** API key from Supabase into the deployment environment:

- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY

The same variable names are documented in the root .env.example. A publishable key may be used by the browser when the RLS policies are correct. Never add a Supabase secret key or legacy service_role key to a VITE_* variable, the frontend, or Git.

## Initial data model

- profiles: authenticated user profile data.
- screens: verified LED screen inventory.
- campaign_requests: public campaign quote submissions, private to admins and the requesting signed-in client.
- campaigns: approved and scheduled advertising campaigns.
- service_requests: public service and technical enquiries.
- installation_jobs: approved installation work and scheduling.
- audit_log: administrator activity history.

Public visitors can submit quote/service requests but cannot list or read other people's submissions. Clients can read only records assigned to their authenticated user ID. Admin policies depend on a trusted app_metadata.role = 'admin' claim.

## Current status

The schema is a reviewed starting point and has **not yet been applied** because the dedicated Supabase organization/project has not been provisioned. Authentication, notification delivery, live data loading, and admin provisioning will be completed after the project exists and the schema has been verified against the live database.
