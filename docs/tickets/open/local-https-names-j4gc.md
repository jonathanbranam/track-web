---
id: tw-j4gc
title: "Local https: every site at a standard name on the home network, with links that stay local"
kind: feature
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

Filed by advisor xmas for the human, 2026-12-20. **Low priority, after Christmas. Don't ready it without the human's word:** "Don't ready it, we aren't building today." This ticket also holds the research.

### The human's words, 2026-12-20 (verbatim)

> we could server https over my home network though, right? can we "let's encrypt" even on a local computer?

> duckdns is getting annoying with the limited 5 domains. And a dns entry can point at a port, right? b/c we're serving this over a custom port not 443??

> create a standard name for every one of my sites; yes, just like you suggested I want every site to load and then I would want home.lan.branam.us to work and open the proper site; all site nav internally should respect this and work properly.

> my DNS is on squarespace

> ok, so, if the duckdns solution then would avoid adding support to my deployed site? That is good. OK, this is low priority, but let's document all of this research and explain both approaches, and the duckdns one as the first suggested approach. Don't ready it, we aren't building today.

### Why

Over plain http on the home network, browsers refuse what needs a secure page. The TV fell asleep on the preview because the Terminal's wake lock was refused (it works on the live site); the camera, motion sensors and installing a PWA are refused too. The TV can't run Tailscale, so the preview's `tailscale serve` address doesn't help it.

## What we want

- Every site has a standard name, for the developer's servers and for the preview, over https with a certificate every device trusts with nothing to install.
- Opening the home site there and following its links, or any link between sites, stays in the same environment: dev to dev, preview to preview. Never to production by surprise.
- One login for all sites of an environment, as in production.
- No port in any address. The deployed sites behave exactly as now.

## How it works, for either approach

- **Let's Encrypt without being reachable:** the DNS-01 challenge proves control of a name by a TXT record, so the machine need not be on the internet. It is also the usual way to get a wildcard certificate.
- **The name points at a home address.** A public A record may hold `10.0.0.113`. Give the Mac a fixed address in the router. Some routers refuse such answers (DNS rebinding protection); the existing http DuckDNS names suggest this one does not.
- **Ports:** an A record can't hold a port. Caddy on the Mac listens on 443 and sends each name to its app's port (`packages/config/dev-ports.json`, `preview-ports.json`).
- **Not a bare IP:** Let's Encrypt issues certificates for IP addresses since January 2026, valid about 6 days, but only for public ones; nobody can prove they own a home address. (The private-address limit is general knowledge of the CA rules, not from a page read for this ticket.) Signing it ourselves (mkcert, Caddy's own CA) works for a bare IP, but every device must be told to trust that CA, which a TV usually can't do.
- **Privacy:** certificate names are public in the transparency logs. A wildcard shows only the wildcard.

## Approach 1, suggested first: DuckDNS, one name per environment

- Two of the account's five names, for example `branam-dev.duckdns.org` and `branam-preview.duckdns.org`, both pointing at the Mac. The apps are under them: `home.branam-dev.duckdns.org`, `xmas.branam-dev.duckdns.org`, `xmas.branam-preview.duckdns.org`.
- **The limit of five does not matter:** DuckDNS answers for any name under yours. Checked 2026-12-20: `time-branam-us.duckdns.org` is 10.0.0.113 and so is `xmas.time-branam-us.duckdns.org`, which nobody set up. The old one-name-per-app scheme can go.
- **Certificate:** one wildcard per environment. Ask for the wildcard only, not the bare name as well: DuckDNS holds one TXT value per name, and users report that asking for both fails. So serve nothing on the bare name.
- **Caddy:** needs the `github.com/caddy-dns/duckdns` plugin (`dns.providers.duckdns`), which the installed v2.11.4 does not have (no DNS plugin is listed): `tls { dns duckdns {env.DUCKDNS_API_TOKEN} }`. The token stays in an env file, never in the repo. Some users report "connection refused" on DNS lookups at first; the plugin has a `resolver` setting.
- **Nothing changes for production:** no record in branam.us, no shared cookie, and the code changes are only in what runs under Vite or outside production.

## Approach 2: names under branam.us

- Records `*.lan.branam.us` and `*.preview.lan.branam.us` pointing at the Mac. Production's `*.branam.us` names are not affected. A wildcard covers one label, hence two.
- **DNS is at Squarespace.** No official API for DNS records was found (searched 2026-12-20; people describe renewing by hand), so Caddy can't write the TXT record there. Two ways round it:
  - **Delegate the challenge to DuckDNS:** one permanent CNAME per wildcard at Squarespace, `_acme-challenge.lan.branam.us` to a DuckDNS name, and `override_domain` in the plugin. Documented in its README. It still needs DuckDNS, but the sites have our own names.
  - **DNS-PERSIST-01:** a new Let's Encrypt challenge with one permanent TXT record and no API at all (announced February 2026). Not checked whether it is open in production yet, or whether Caddy supports it. Look again when this is picked up.
- **The login cookie clashes.** Production sets `sid` on `.branam.us`, so browsers would also send the live login to the local sites, which use the same name: logins may fail in confusing ways, and live session tokens reach the development server. The cookie needs another name outside production.

## Changes needed either way

- `Caddyfile.local`: https by wildcard, one route per app, for dev and the preview. The human's own dev servers and how they start them must keep working.
- **Navigation:** `getAppUrl` (`packages/config/src/index.ts`) knows localhost, IPv4 and the old `-branam-us.duckdns.org` names; teach it "same environment, other app" and fix its tests. It knows only the dev ports today, so on the preview's `http://<ip>:61xx` it links to the dev servers: fix that too. Only `client-home`'s directory uses it. `packages/auth/src/UserChip.tsx` links to `https://me.branam.us` always; use `getAppUrl` there.
- **Check, probably leave:** invite links (`src/routes/admin/invites.ts`) and the gift and clue tag addresses in xmas, which are production's on purpose, as they are written on tags.
- **One login:** outside production the cookie is for one host only. That works today because ports share a host, but separate names would each need a login. Set the cookie's domain from an optional setting (for example `.branam-dev.duckdns.org`); unset keeps today's behaviour. Browsers allow it: `duckdns.org` is on the Public Suffix List, so each DuckDNS name counts as a site of its own.
- `local-testing.md`, `docs/dev-second-instance.md`, the keep-in-sync list in `CLAUDE.md` and the deployment spec, if they change.

## Open for the human

- The exact names, and whether the old DuckDNS names can be dropped.
- A DuckDNS token on the Mac (theirs to create and place).

## Done when

- On the TV, an iPhone and a laptop with nothing installed: every app opens at its name over https, for dev and the preview, with one login per environment; the home page's links and the user chip stay in that environment.
- The Terminal keeps the TV awake on the preview.
- Tests for `getAppUrl`; production's links and cookies are unchanged.

## Sources

- https://github.com/caddy-dns/duckdns (configuration, challenge delegation)
- https://caddy.community/t/wildcard-domain-with-duckdns/31024
- https://community.letsencrypt.org/t/unable-to-create-wildcard-certificate-on-duckdns/190287 (wildcard or bare name, not both)
- https://publicsuffix.org/list/public_suffix_list.dat (lists duckdns.org)
- https://letsencrypt.org/docs/challenge-types/ (DNS-01, delegation)
- https://letsencrypt.org/2026/02/18/dns-persist-01
- https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability
- https://community.letsencrypt.org/t/certbot-plugin-for-squarespace-domains/210682
