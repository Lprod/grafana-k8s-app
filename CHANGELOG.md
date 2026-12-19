# Changelog

## 3.1.0

- **Requires Grafana 12.4 or later** (was 12.3). The app now builds against the
  Grafana 13.4 packages and `@grafana/scenes` 9, whose only breaking change is
  that it needs Grafana 12.4. Grafana 12.3 is no longer supported.
- **A remembered Thanos datasource that no longer exists is ignored.** After an
  org switch in the same browser tab, or once the datasource was deleted, pages
  without `var-datasource` in their URL started on that missing datasource and
  every panel failed. Only a datasource Grafana still knows is used now;
  otherwise the configured default applies.
- **Resource Simulator: borders and row backgrounds render again, and the page
  follows the Grafana theme.** Its styles read the CSS variables
  `--border-weak` and `--background-secondary`, which Grafana never defines, so
  the section borders, table row lines and expanded-row backgrounds were
  missing. They now use theme tokens, and the quota cards, meters and badges
  take their status colors (OK / warning / exceeded / unlimited) from the theme
  instead of fixed colors. The Namespace Drilldown's quota cards share these
  styles.
- Cards, the Search dropdown and "Recently viewed" list, and the `/` jump dialog
  use Grafana's container border radius, so they match the rounder look of
  Grafana's visual design refresh (preview in 13.4).

### Development

- The dev server (`npm run server`) now runs **Grafana 13.4.0**. 13.3 and 13.4
  have no plugin migration guide, and none of their breaking changes touch an
  API this app uses. All pages were clicked through on 13.4.0, with and without
  the `grafana.visualDesignRefresh` preview: no panel errors and no new console
  errors.
- `@grafana/data`, `i18n`, `runtime`, `schema` and `ui` moved from 13.1.0 to
  **13.4.0**, `@grafana/scenes` from 8.13.6 to **9.4.0**, and React plus its
  types to **19.2** (the Grafana 13.2+ packages require React 19). No app code
  needed changing; the code stays React-18-compatible because Grafana 12.4 to
  13.1 still run React 18. `jest.config.js` now transforms `@react-hookz/web`
  and `.mjs` files, which `@grafana/data` 13.4 loads. `npm audit` reports fewer
  issues than before the upgrade (high: 10 -> 5). The lint run shows 27
  deprecation warnings (theme typography `body`/`bodySmall`/`h3`, `Alert` ->
  `Banner`); their replacements don't exist in older Grafana versions, so they
  stay for now.
- Lockfile-only security updates within the existing version ranges:
  `cross-spawn`, `dompurify`, `brace-expansion`, `websocket-driver`, `ws`,
  `zod`, `react-router-dom` 6.30.6, `semver`, `terser`, `serialize-javascript`.
  The release workflow's plugin validator fails on high/critical osv-scanner
  findings; the only one left, `react-router` 6 (no fixed 6.x release), comes
  in through `@grafana/runtime` and is filtered by the validator.

## 3.0.4

- **The chosen Thanos datasource (Prod/Test) now follows you to every page.**
  On every list page except the home page the picker wrote its choice under a
  numbered URL key (`var-datasource-3` on Clusters, `-5` on Namespaces, ...),
  because each top-level page has its own "datasource" variable and Scenes
  numbers same-named ones. Clicking a row then opened the drilldown on the
  default datasource. Only the page you are on now syncs the variable, so the
  URL always says `var-datasource`. Links that never carried the datasource
  (left nav, "View nodes"/"View alerts", cluster title links, alert banners,
  Search, the `/` jump, "Recently viewed") now land on the datasource last
  chosen in the browser tab instead of the default. A link that names a
  datasource still opens that one.

## 3.0.3

Fixes from a review of the whole app against the running demo stack.

- **Workload Drilldown: the health banner counts alerts again.** Since 3.0.1
  the banner's alerts query had a closing parenthesis inside a label matcher
  and Prometheus rejected it. The banner therefore showed "No firing alerts"
  on every workload, whatever was firing. A new unit test checks the brackets
  of every query in `src/queries`.
- **Health banners no longer show "healthy" when they don't know.** While
  their query was still running, and when it failed, the Cluster, Node,
  Namespace, Workload and Pod banners showed a green "… is healthy" and "No
  firing alerts". They now show "Checking … health…" while loading and
  "… health unknown - the health query failed" on an error.
- **Workload and Pod banners say why they are red.** A workload with unready
  pods now reads "Workload is not healthy - 0 of 2 pods ready". The alerts
  button next to it only counts real alerts; it used to show "1 firing alert"
  for unready pods when no alert was firing. While the banner is red for such
  a reason, a zero count is shown in neutral grey instead of a green tick.
- **Job tables only list jobs that started in the selected time range.** The
  Jobs tab, the CronJob Drilldown's "Runs" and the Job Drilldown's "Previous
  runs" also listed every older job kube-state-metrics still knew, as rows
  with an empty START and END. Those rows are gone; with no job in the range
  the table says "No jobs started in the selected time range."
- **Name columns keep a minimum width.** Node, pod, workload, job, cronjob,
  alert, cluster and namespace columns no longer shrink until every row reads
  the same truncated prefix. Tables scroll sideways a little sooner instead.
- **Cluster Drilldown: the health banner links to the cluster-tests
  dashboard.** A "Cluster tests" button next to the banner text opens
  `/d/aehmig9tia5fkb/cluster-tests` for this cluster, with the page's Thanos
  data source and time range.
- **Toolbars wrap instead of overflowing.** On the Alerts page and on the
  Workload, Pod and Node Drilldowns the time picker, refresh, copy-link and
  jump buttons were pushed off-screen behind a horizontal scrollbar at 1600px
  with the navigation docked. On the Workloads list the "All" chips of the
  pickers were squeezed to nothing. The pickers now move onto a second line,
  and the time controls stay together on the right. This also holds with the
  Assistant sidebar open.
- **Kubernetes home page: the Cluster and Namespace pickers now filter the
  whole page.** Only the six top tiles and the images table followed the
  Cluster picker, and nothing followed the Namespace picker. The twelve issue
  tiles, the issue table, the Efficiency tab and the Alerts tab always showed
  every cluster. Node-level tiles still ignore the Namespace picker, because
  nodes have no namespace.
- **Kubernetes home page: "View detail" scrolls to the issue table.** The
  table is below the fold, so the link looked like it did nothing.
- **Kubernetes home page: no more empty-state sentence inside table rows.** A
  row with an empty cell showed, for example, "No pods are stuck in Pending."
  in that cell. The sentence now only appears when the table has no rows. The
  issue table also lost its "Time" column.
- **Efficiency tab: units and readable bars.** The waste panels show cores and
  MiB/GiB instead of a bare number, and their bars start at zero (a steady
  value used to draw an empty bar). The five tables name their value column
  ("CPU request", "Requested but unused", …) and give it a unit.
- **Search: the search term survives a reload, a shared link and the Back
  button.** The page ignored `var-search` in the URL and cleared it shortly
  after loading. The thin lines above the first result table are gone too.
- **Jobs table: "–" instead of "NaN"** in DURATION for a job that has no end
  time.
- **Logs/Events bar charts: readable time axis.** The rotated labels no longer
  overprint each other.

## 3.0.2

No functional changes; this release ships the 3.0.1 fix, whose release build
failed.

- **Release build unblocked.** The plugin validator's vulnerability scan
  rejected three newly published advisories in build/test-only dependencies
  (none of them part of the plugin bundle). `basic-ftp` and `source-map-js` are
  now pinned to patched versions. `braces` has no patched release (the
  maintainer disputes the advisory), so `GHSA-vfj7-8cjw-p6xm` is ignored in a
  new `osv-scanner.toml` until 2026-12-01.

## 3.0.1

- **Fixed "duplicate series" errors in tables when a namespace exists in
  several clusters.** The CPU and memory columns of the Workloads table, the
  Namespace Drilldown's Workloads table and the Workload Drilldown's memory
  panel and Pods table joined each pod to its workload by namespace and pod
  name only, not by cluster. A pod with the same name in the same namespace of
  two clusters (typical for StatefulSet pods such as `k8s-vector-0`) made
  Prometheus reject the whole query with "found duplicate series for the match
  group ... many-to-many matching not allowed". These joins now also match on
  `cluster`, and the workload lookup is deduplicated so that extra labels can't
  cause the same error. Namespace storage, the workload alerts badge and the
  Alerts page got the same deduplication.

## 3.0.0

Phase 4 of the UX review ("new capabilities"): `F-04`, `F-05` and `F-11`. The
major version marks the new way of moving around the app, not a breaking change:
nothing was removed, and `grafanaDependency` is unchanged.

- **Jump to any object from anywhere: press `/`.** An overlay opens over the
  current page. Type part of a name and Enter opens that cluster's, node's,
  namespace's, workload's or pod's Drilldown, keeping the current time range.
  It works like the Search page's own suggestions: same six queries, cluster
  context, match highlighting, arrow keys. The first hit is preselected. With
  nothing typed it lists "Recently viewed". It doesn't open while typing in a
  field, and not on the Search page, which is unchanged. Every other page's
  toolbar also gets a search button next to "copy link" that opens the same
  overlay; its tooltip names the shortcut. New `src/scenes/objectJump.tsx`,
  with unit tests.
  Known cosmetic cost: on the Workloads list, with four filter pickers in one
  toolbar, Grafana 13.2 already squeezed the "All" chips to "A" at 1600px, and
  the extra button squeezes them to an empty chip. At 1920px it all fits.
- **CronJob run history at a glance.** The Cronjobs table (All Jobs) has a new
  LAST RUNS column: one bar per run for each CronJob's newest 10 Jobs (green complete,
  yellow running, red failed - the same rule and colors as the CronJob Drilldown's
  Runs table), plus the success rate of the finished ones. Each bar links to its
  Job Drilldown; the column sorts by success rate. It takes every Job seen in
  the selected time range instead of only the Jobs *started* in it, because
  kube-state-metrics keeps just the Jobs the CronJob's history limit retains (3 + 1
  by default). With the "started in range" rule, an hourly CronJob would get one bar in the default
  1h view. New `src/scenes/cronjobRunHistory.tsx`, with unit tests.
- **Export any table as CSV.** Every table panel's menu has "Export CSV" next to
  "Explore". The file contains what the table shows: renamed column headers,
  value mappings and units. There are three differences from the screen:
  timestamps are written as absolute dates instead of "5 minutes ago", all rows
  are exported instead of only the current page, and the oc / Investigate
  button column is left out. The file is semicolon-separated with a UTF-8 BOM,
  so a German-locale Excel opens it straight into columns. New
  `src/scenes/tableExport.ts`, with unit tests.
- Demo data: five more past runs for the demo CronJobs, and a final status for
  the three old `*-29160480` runs, so the strip has something to show.

## 2.4.0

Third phase of the UX review, and the dev environment moved to Grafana 13.2.2.

- **Search tells same-named objects apart.** Suggestions now show the cluster next
  to the immediate parent ("default · demo-cluster-gce"), so the same Deployment
  name in two clusters no longer renders as two identical rows with no way to know
  which one a click would open.
- **Search is keyboard-driven and shows what matched.** Arrow keys move through the
  suggestions across all categories, Enter opens the highlighted one (and, with
  nothing highlighted, still shows all results as tables), Esc closes; a hint line
  at the bottom of the dropdown says so. The matched part of each name is
  highlighted - case-sensitively, because the queries match case-sensitively.
- **"Recently viewed" on the empty Search page.** Every drilldown a user lands on -
  however they got there - is remembered in their own browser and listed with its
  kind, namespace and cluster, most recent first (up to 8). New
  `src/scenes/recentObjects.ts`, with unit tests for the URL parsing.
- **Logs and Events tabs on the Node, CronJob and Job Drilldowns** - the last six
  "coming soon" tabs in the app. Node scopes by `k8s.node.name` (events: also the
  events about the Node object itself); CronJob and Job match on the
  `orchestrator.resource.name` prefix the Workload Drilldown already uses, which
  catches the CronJob's Jobs and all of their pods. CronJob and Job Drilldowns gain
  the logs datasource picker these tabs need. Shared `getRawLogsTabScene` in
  `logPanels.tsx` instead of a fourth copy of the same tab.
- **The Resource Simulator opens on a namespace it can model.** Its namespace picker
  is now ordered by Deployment + StatefulSet count, busiest first, instead of
  alphabetically - which had opened it on an empty namespace and its "No workload
  rows" state. Empty namespaces stay selectable, at the end.
- **Fixed:** a long quota-card label ("PersistentVolumeClaims") pushed its status
  badge out of the card and over the next card's title. The label now wraps inside
  its own card.
- **Node banner no longer contradicts itself.** "Node is healthy" in green next to
  "1 firing alert" in orange now reads "Node conditions OK" - which is what the
  banner actually checks (`kube_node_status_condition`); alerts stay on the button.

### Development

- The dev server (`npm run server`) now runs **Grafana 13.2.2**, pinned in the root
  `docker-compose.yaml` (the documented override; `.config/` is left as scaffolded).
  13.2 runs React 19 and shares that instance with every plugin; this one checks
  clean with `@grafana/react-detect` and was clicked through on 13.2.2 without React
  warnings. `@grafana/*` packages are still 13.1.0.
- Demo Elasticsearch data now carries `k8s.node.name` and events about the Node
  objects themselves, so the new Node Logs/Events tabs have something to show.

## 2.3.0

Two phases of a UX review carried out against v2.0.6: a polish pass over labelling,
theming and empty states, then a pass making the list pages hold up against a real
cluster's row counts. UX-01 (column widths), UX-04 (content-sized panel heights) and
UX-16 (empty-time-range hint) were reviewed and dropped from scope by decision.

### Readability and labelling

- **Usage-tier icons are now visible in the light theme.** The three fill-level
  glyphs beside every CPU/Memory value (Clusters, Nodes, Namespaces, Workloads and
  every drilldown table, plus each list page's own "Resource usage: low / med /
  high" key) were pure-white PNGs - invisible against the light theme's white table
  background. They are now inline SVG, drawn in the row's own tier color
  (orange/green/red) instead of a neutral white, so the glyph matches the value
  beside it. `src/img/usage-{low,med,high}.png` are gone.
- **Info cards now use plain-language labels.** Every drilldown's information cards
  showed raw metric label names - `node_container_runtime_version:`,
  `node_os_image:`, `vcf_esx_host:`, `clustername:`, `cluster name:`, `egress ip:`,
  `next scheduled:` and so on, lowercased and colon-suffixed. All 47 are now
  Title-Case plain language ("Container runtime", "Operating system", "ESXi host",
  "Cluster", "Egress IP", "Next run"). The label already sits on its own line above
  its value, so the trailing colons were redundant.
- **The CronJob and Job Drilldowns no longer print their PromQL into the legend.**
  The four "optimization" panels on those two Overview tabs built their queries
  without a `legendFormat`, so Grafana named each series after its own (multi-
  thousand-character) query expression. They now use the same wording as the
  Pod/Workload Drilldowns' equivalent panels. Their panel height also went 300 ->
  400 to match every sibling optimization panel, which is what was clipping the
  last legend row.
- **The Node Drilldown's Dependencies graph has a readable legend.** Grafana's Node
  Graph panel renders its own legend from the field names and offers no option to
  turn it off, so it was listing `mainstat`, `secondarystat`, `arc__cpu_low` ...
  `arc__mem_high` and `color`. Each of those fields now carries a `displayName`
  ("CPU usage", "CPU 0-60%", "No usage data", ...), turning that legend into a real
  key. The hand-written explainer line above the panel dropped the tier ranges it
  now duplicates and kept only what the built-in legend cannot show (the solid-red
  "not ready" fill).
- **Counter tiles show 0 instead of "No data".** `count(<selector>)` returns no
  series at all when nothing matches, so the Kubernetes home page's twelve issue
  counters and six inventory tiles rendered Grafana's generic "No data" - which,
  next to eleven siblings showing real numbers, reads as a broken tile rather than
  "nothing wrong here".
- **Custom table cells have hover tooltips.** The app's own cell renderers (value +
  tier icon, the value/percent/bar meter, and the ready/desired pods bar) now carry
  a native `title`, so a value too wide for its column is still readable. Grafana
  already does this for panel titles and table column headers; it does not do it
  for a custom cell renderer's own output.


### Lists, sorting and sharing

- **Every table is paginated.** All 35 table panels now set `enablePagination`.
  With 2-9 demo rows this mostly adds a row count ("1 - 9 of 9 rows"); against a
  real cluster it is the difference between a list page and an unbounded scroll
  inside a fixed-height panel. It also removes most of the dead space the panels
  used to leave below short tables, since a paginated table fills the height it is
  given with rows.
- **Lists lead with what needs attention.** New `sortRowsByRank` transform
  (`tableCells.tsx`) sorts a table's rows in the data pipeline rather than via
  Grafana's `sortBy` panel option, which can only sort a string column
  alphabetically - the wrong order for a severity, where "critical" would land
  under "info". Applied to:
  - the Alerts table, by severity (critical, warning, info);
  - the Clusters, Nodes and Namespaces lists, by firing-alert count;
  - the Workloads list, by *missing* replicas - it has no Alerts column, so a 0/2
    deployment sorting above a 2/3 one is the health signal that table does carry.

  The sort is stable: rows with nothing wrong keep the order the join or merge
  produced, so the all-quiet case still reads in its familiar order, and clicking
  any column header re-sorts exactly as before.
- **"Copy link" in every page toolbar.** Every page already kept its full state -
  filters, datasource, time range - in the URL, but nothing surfaced that; sharing
  a filtered view meant knowing to copy the address bar. A link button now sits at
  the right end of all 16 page toolbars. The clipboard helper was extracted out of
  `ocCell.tsx` into `scenes/copyLink.tsx` so the per-row `oc` copy and this share
  one implementation.
## 2.2.8

- Fixed **Container restarts**/**Pod restarts** drawing a fake 2-hour band for a single, isolated restart - confirmed live (a pod restarted once at 17:14, marker shown as 17:14-19:14). `increase()` over a window stays positive for the *entire* window after even one restart, so `v2.2.7`'s fixed 2h window (right for surviving Thanos downsampling, wrong for shape) drew every restart the same way regardless of whether it repeated. Shrunk to 10m for these two layers only, sized off Kubernetes' own CrashLoopBackOff behavior (its backoff delay between restarts caps at 5m) - a still-looping pod always restarts again within 10m and keeps the band growing, while an isolated restart reverts to a short blip close to a line once nothing follows. Trade-off: 10m can't reliably span two of Thanos's downsampled points the way 2h could, so a single isolated restart old enough to already be downsampled risks going undetected again.

## 2.2.7

- **Container restarts**/**Pod restarts** no longer use the edge filter added in `v2.2.6` - confirmed live it cut a still-ongoing CrashLoopBackOff's markers off partway through (a real one kept restarting past 6am with no dips in its restart rate, but the markers stopped at 6am), and doubling the query's own cost per step (two full-window lookups instead of one) is the leading suspect. On reflection this was also the wrong shape for a restart in the first place, confirmed live: users read a run of restart markers as "the loop was active this whole time," not noise to collapse into one point - unlike a Rollout or a vMotion, a restart isn't always a one-time event. Both now draw as a continuous band for as long as the underlying `increase(...) > 0` stays true, growing live while a loop is active and ending only once it's genuinely been quiet for a full window. Rollouts and vMotion keep the `v2.2.6` edge filter - both are genuinely instantaneous events, and don't share the cost concern (one series each, not "however many pods a workload is currently crash-looping through").

## 2.2.6

- Fixed all four annotation markers (Rollouts, Container restarts, Pod restarts, vMotion) landing up to a full window-width late (confirmed live: a ~14:00 vMotion showed up at 15:00) - `v2.2.5`'s fix for the smear (matching the query's Min step to the fixed window) worked, but meant the marker could only ever land on that coarse step's own grid, as late as the whole window after the real event. Replaced that with an edge filter (`current unless past`, `past` being the same expression shifted back by one Min step via `offset $__interval`) that suppresses a result already true a step ago, collapsing the smear down to its first tick regardless of how fine the step is - so the Min step goes back to being small (5m) for much closer-to-real-time placement, without the multi-hour band returning.

## 2.2.5

- Fixed all four annotation markers (Rollouts, Container restarts, Pod restarts, vMotion) drawing as a smear spanning the whole lookback window instead of a single line, confirmed live: `$__rate_interval` scales with the dashboard's own time range, not with how compacted the underlying Thanos data is, and without an explicit query-level `interval` (Min step) matching it, every one of the (much finer) evaluation steps within that window whose own lookback still reached the event produced its own marker. Switched to a fixed window per query (2h for Rollouts/Container restarts/Pod restarts, matching Thanos's 1h-resolution downsampled blocks - a narrower window can't reliably straddle two downsampled points; 1h for vMotion, keeping its already-fixed 5m subquery resolution) with `interval` set to that same window, per Grafana's own Prometheus-annotations documentation (`grafana.com/docs/grafana/latest/datasources/prometheus/annotations/`), which uses fixed windows for exactly this shape of query rather than `$__rate_interval`. Trade-off: the marker can land up to that window's width after the real event, wherever Grafana's step grid happens to fall - not pixel-precise, but reliably one line instead of a multi-hour band.

## 2.2.4

- Fixed **vMotion markers** still not catching a real migration, confirmed live in Explore: the `max_over_time` subquery's resolution (`1m`, added in `v2.2.2`) was a guess at typical Telegraf/vCenter scrape cadence, and this environment's real one is closer to 5m - querying at a *finer* resolution than the real data doesn't sample more of it, it just risks every resampled point landing between two real samples instead of on one. Widened to `5m`.

## 2.2.3

- Fixed **Container restarts**/**Pod restarts**/**Rollouts** markers going silent for anything more than a few hours old, confirmed live: this app queries through Thanos, which compacts data older than its full-resolution retention window into downsampled 5m/1h blocks holding only a handful of per-series aggregates (count/sum/min/max/**counter**), not individual samples - `changes()` has no way to read that. Switched all three to `increase(...) > 0`, since `counter` is precisely the aggregate Thanos keeps so `rate()`/`increase()` stay correct across that compaction.
- Made **vMotion markers** more robust the same way, but with `max_over_time(...) > 1` instead of `increase()` - the signal here goes back down within the same window (host count briefly 1→2→1), which `increase()`'s *net*-change-only view would just cancel back out and miss. This isn't a full fix for an old-enough vMotion, though (confirmed live): the count is computed from two separately-downsampled `esxhostname` series, and if Thanos happened to compact them into non-overlapping time buckets, the brief co-occurrence this query depends on is gone from storage entirely - no query-side function can recover it after the fact.

## 2.2.2

- Fixed the new **vMotion markers** (Node Drilldown, added in `v2.2.0`) never actually firing, confirmed live: the underlying signal is real (the OpenShift Ops team confirmed in Explore that `esxhostname` count briefly reads 2 for under 3 minutes during a real migration), but the query's subquery (`[$__rate_interval:]`) left its resolution empty, which defaults to Prometheus's *global* `evaluation_interval` server setting rather than the actual scrape cadence - coarse enough in this environment to step over that whole 3-minute window without ever landing a sample inside it. Fixed by giving the subquery an explicit `1m` resolution.

## 2.2.1

- Fixed the release pipeline again: the `v2.2.0` tag push failed CI's plugin-validator step the same way `v2.0.4`/`v2.0.5` did (`osv-scanner detected a high severity issue in package js-yaml`, CVE/GHSA-2883-xcg3-v3hh - CPU exhaustion via `maxTotalMergeKeys`), another newly-disclosed transitive-dependency CVE unrelated to `v2.2.0`'s own changes. `js-yaml` shows up twice in the tree at two different major versions - `4.3.1` via eslint's `@eslint/eslintrc` (and, deduped, `fork-ts-checker-webpack-plugin`'s `cosmiconfig`), `3.15.1` via jest's `@istanbuljs/load-nyc-config` - both dev-tooling-only, never bundled into the shipped plugin. Pinned both independently via `overrides` (`^4.3.2` for the top-level one, `^3.15.2` scoped under `@istanbuljs/load-nyc-config` for the other) rather than one blanket override, since forcing the nyc-config loader onto js-yaml 4.x would hand it a package whose API changed incompatibly from 3.x.

## 2.2.0

- Added **vMotion markers** to the Node Drilldown: a new "vMotion" annotation layer, drawn as a vertical line across every timeseries panel on all tabs, marking the moment vSphere live-migrated a node's underlying VM to a different ESXi host - invisible to Kubernetes itself (no reboot, no pod eviction), so nothing else on the page would ever show it. Detected from `vsphere_vm_mem_memorySizeMB{vmname=<node>}`: normally exactly one `esxhostname` reports for a node, and the count briefly reads 2 during the handoff between hosts, which a `changes(...) > 0` query (the same shape the existing Rollouts/restart markers use) picks up. Toggle lives in the page controls next to the other layers.
- Fixed **"Container restarts" markers** (Pod/Workload Drilldown) never firing for a pod that was replaced outright (`kubectl delete pod`, a rollout, an eviction) rather than crash-looping in place - `kube_pod_container_status_restarts_total` is per-container and resets to 0 on the replacement pod, so the existing `changes(...)` query had nothing to catch there. Added a second layer, **"Pod restarts"**, based on `kube_pod_status_phase{phase="Running"}` instead, which reliably flips 0→1 for any new pod object regardless of whether its name is new or reused.

## 2.1.0

- Linked every place this app surfaces a VMware/vSphere entity through to its own drilldown in the sibling `grafana-vmware-app` plugin (id `debeka-vmware-app`): the Node Drilldown Overview tab's `vcf_clustername`/`vcf_esx_host`/`vcf_vcenter` info-card rows (Clusters/Hosts drilldowns, and the Overview page - scoped to one vCenter - for `vcf_vcenter`), the Node Drilldown Dependencies tab's Node Graph (its VCF Cluster/ESXi Host chain nodes get real "View VMware cluster"/"View ESXi host" context-menu links instead of dead ones), and the Cluster Drilldown Overview tab's `provider` info-card row (same vCenter-scoped Overview link). Also fixed an unrelated but adjacent gap noticed while doing this: the Pod Drilldown's own right info card had a `node:` row with no link at all (unlike its `cluster:`/`namespace:` neighbors) - now links to this app's own Node Drilldown.
- New shared `src/scenes/vmwareLinks.ts` for these cross-plugin URLs. Deliberately doesn't carry over this app's `${__url.params}`/time-range query string the way in-app cross-page links do - both plugins happen to name their own Thanos datasource template variable `datasource` but default it to different UIDs, so forwarding it would hand the VMware app a datasource UID that isn't even one of its own variable's options.

## 2.0.6

- Fixed the release pipeline itself: the `v2.0.4`/`v2.0.5` tag pushes both failed CI's plugin-validator step (`osv-scanner detected a high severity issue in package fast-uri`), so neither actually produced a GitHub release despite tagging/pushing successfully - a newly-disclosed CVE (published 2026-09-02) against `fast-uri@3.1.5`, a transitive build-time-only dependency (via `copy-webpack-plugin` → `schema-utils` → `ajv`), not a change introduced by either of those releases. Pinned it to `^3.1.7` (patched) via an `overrides` entry in `package.json`.

## 2.0.5

- Fixed the Node Drilldown Dependencies tab's v2.0.4 usage-tier coloring never actually appearing (every pod/node stayed a flat fallback blue, with no CPU/Memory % text at all) - the tab's own query runner has 11 queries sharing one data request, so Grafana names every query's own value field `Value #<refId>` (e.g. `Value #nodeCapacity`) instead of the plain `Value` the code was looking for, silently failing every usage lookup. Fixed by matching the value field by type instead of a hardcoded name. Also bumped the minimum visible ring-segment size so a real but small usage percentage (typical for this demo's mostly-idle pods) still reads as a visible partial ring instead of a barely-visible sliver, and the CPU/Memory % text now shows one decimal place instead of rounding small values down to a misleading "0%".

## 2.0.4

- Reworked the Node Drilldown Dependencies tab's node coloring, based on live feedback that pods/vSphere nodes all looked flatly green/blue with no real information in them:
  - The ring around a node's circle now shows real CPU and Memory usage (% of the node's own capacity), each colored by this app's usual 0-60% orange / 60-90% green / 90-100% red thresholds - CPU as the top segment, Memory below it. The exact percentages are also shown as plain text inside the node.
  - A pod (or the node itself) that isn't Ready now renders with a solid red fill, replacing the previous "colored by how much of the node's CPU it occupies" ring - readiness and usage are now two separate, simultaneously-visible signals instead of one ring trying to carry both.
  - The vSphere chain nodes (ESXi host/VCF cluster/vCenter) - which have no usage data to color by - each get a distinct color per hop instead of the same flat blue, so the chain reads as a real hierarchy rather than one undifferentiated color.
  - Added demo `kube_pod_status_ready` data so pod readiness has something real to render locally.

## 2.0.3

- Fixed the Node Drilldown Dependencies tab rendering every node colorless (grey) regardless of its actual pod-CPU-share tier. Root cause: the panel emitted `arc__fill`/`arc__fill_color` fields on the theory that a near-complete arc plus a per-row color string would paint a solid-colored disk - neither assumption matches Grafana's real Node Graph behavior. Any field named `arc__<name>` is parsed as its own ring segment, so `arc__fill_color` was never read as a color source at all, just a second, malformed segment (color-name strings instead of the 0-1 fractions arc segments require); an arc segment's actual color comes only from that field's own `config.color.fixedColor` - one value for the whole field, not per-row - which `arc__fill` never had set, so its segment always rendered colorless. With any `arc__*` field present, Grafana never falls back to the plain (correctly per-row) `color` field either, so every node lost its color regardless. Removed both `arc__*` fields; nodes are colored by their `color` field again.

## 2.0.2

- Fixed the Job Drilldown's Overview/CPU/Memory tabs showing no CPU/Memory data for many Jobs: their `pod=~"..."` filter was resolved through a hidden Pod picker variable backed by a `workload="<job>"` label lookup that comes back empty for a standalone (non-CronJob-owned) Job, which Grafana then interpolates as the literal, matches-nothing regex `pod=~"()"`. Replaced it with a literal `pod=~"<job>.*"` prefix match (a Job's pod names are always the job name plus a random suffix) - the same pattern this page's own Pods table already used correctly.
- Removed the `--context <cluster>` flag from every generated `oc` command (the row-action button's copy-to-clipboard menu) - this org's kubeconfig context names don't match Prometheus's own `cluster` label, so the flag never resolved to a real context and made every command fail outright. Commands now assume you're already `oc login`'d to the right cluster.
- Reworked the Node Drilldown's Dependencies tab layout for nodes running many pods (30-40 in practice): switched the Node Graph panel from Grafana's default force-directed physics layout to its "layered" layout, and reversed the vSphere-chain edges (vCenter → VCF cluster → ESXi host → node, rather than node → ESXi → …) so the layered ranking puts the physical infrastructure chain in columns to the node's left and every pod in columns to its right, with the node itself in the center - instead of a force-directed jumble that got unreadable well before pod counts this high. Pods within their column are also now ordered by CPU share, heaviest first.

## 2.0.1

- Added a **Dependencies** tab to the Node Drilldown (`/nodes/:cluster/:node/dependencies`) - a Node Graph panel showing the selected node's pods on one side and the physical vSphere chain it runs on (ESXi host → VCF cluster → vCenter) on the other. Pod nodes show CPU usage and % of the node's own CPU capacity, are colored green/orange/red the more of the node's capacity they occupy, and their context menu (click to open) shows their Namespace/Workload plus links straight to the Namespace/Workload/Pod Drilldowns.

## 2.0.0

- Added a top-level **Search** page (`/a/debeka-k8s-app/search`, first entry in the nav, ahead of Clusters) - "Find k8s objects, fast". A full-width search box plus Clusters/Nodes/Namespaces/Workloads/Pods/Containers filter pills, mirroring Grafana Play's own reference search page:
  - Typing shows a live, grouped autocomplete dropdown (matched name, its immediate parent underneath, category label) - clicking a suggestion navigates straight to that object's own Drilldown page.
  - Pressing Enter commits the search: the dropdown closes and the same data renders as full tables below, but only for categories with at least one match - a category with no matches isn't shown as an empty table, it's simply omitted. No matches anywhere shows a "No results found" warning instead.
  - The filter pills scope which categories are searched at all, not just which are displayed - with none selected, all six are searched.
  - Every result row links to its own existing page (Cluster/Node/Namespace/Workload/Pod Drilldown); Containers have no dedicated page in this app, so both their table column and dropdown suggestion link to the container's own pod instead.
- This is the app's first release the user considers a complete "v1" of the product, hence the major version bump rather than another minor one.

## 1.13.0

- Added a **Job Drilldown** page (`/jobs/job/:cluster/:namespace/:job`), reached from the All Jobs page's Jobs tab (its JOB column is now a link, previously plain text) and from the CronJob Drilldown's own "Runs" table (same fix). Title renders the job name, a red "job" badge, and an "in cluster X" subtitle, matching every other drilldown page's shell. Tabs: Overview, CPU, Memory (all three built out), Logs and Events still coming soon.
  - **Overview**: a "Job information" heading with two info cards (cluster/namespace/job/controlled by - the owning CronJob, linked, or "–" for a standalone Job; start/end/success/fail), a "Job optimization" heading with Job CPU/Memory timeseries, a "Pods" table (POD/CURRENT PHASE/START/END/DURATION/RESTART POLICY) with a per-pod "phase" state-timeline panel underneath each row (new to this app - built with `SceneByFrameRepeater`), and a "Previous runs" table (JOB/START/END/DURATION/FAIL/SUCCESS/PODS-COMPLETION) listing this same recurring Job's earlier runs, reusing the CronJob Drilldown's own Runs legend and PODS/COMPLETION coloring.
  - **CPU and Memory tabs**: same layout as every other CPU/Memory tab in this app (3 stat panels, Overview: usage, stacked Distribution, Alignment, and a Pods table) - the given queries turned out byte-for-byte identical to the CronJob Drilldown's own CPU/Memory tabs, so they're reused directly rather than duplicated. The one real difference: a Job (unlike a CronJob) has an exact identity, so these tabs resolve the queries' `pod=~""` placeholder against a genuine hidden Pod variable instead of the CronJob Drilldown's namespace-wide `.+` fallback.
  - Found and fixed a real bug while building the per-pod phase panels: a Job with zero pods matching the current time range still comes back as one frame with an empty fields array (same "empty-result instant query" gotcha documented elsewhere in this app), which made `SceneByFrameRepeater` render one bogus placeholder panel - now filtered out before the repeater sees it.
  - `InfoCard`'s `href` can now optionally be a per-row `(frames) => string | undefined` callback, not just a fixed string - needed for "controlled by", whose link target (the owning CronJob's name) is only known once its own query returns.
  - Extended `InvestigateEntityKind` with `'job'`.
  - Added minimal demo data (`kube_pod_owner`/`kube_pod_status_phase`/`kube_pod_start_time`, and a new `kube_pod_restart_policy` metric) for the existing "running" demo pod so the new Pods table and phase panels had something real to render.

## 1.12.0

- Added a **CronJob Drilldown** page (`/jobs/cronjob/:cluster/:namespace/:cronjob`), reached from the All Jobs page's Cronjobs tab - its CRONJOB column is now a link (previously plain text). Title renders the cronjob name, an orange "cronjob" badge (Grafana's filled brand-gradient style), and an "in cluster X" subtitle, matching every other drilldown page's shell. Tabs: Overview, CPU, Memory (all three built out), Logs and Events still coming soon.
  - **Overview**: a "Cronjob information" heading with two info cards (cluster/namespace/cronjob/status; schedule/created/next scheduled/last scheduled), a "Cronjob optimization" heading with CronJob CPU/Memory timeseries, and a "Runs" heading with a JOB/START/END/DURATION/SUCCESS/PODS-COMPLETION table showing every Job this CronJob has spawned, colored by status (green/yellow/red for complete/running/failed).
  - **CPU and Memory tabs**: the same layout as the Namespace/Workload Drilldowns' own CPU/Memory tabs - 3 stat panels (Alerts: Firing / Scheduling: Containers with requests set / Alignment: usage/requests), an Overview: usage timeseries, a stacked Distribution: Pod usage timeseries, an Alignment: Pod Usage/Requests (%) timeseries, and a Pods table.
- Extended `InvestigateEntityKind` with `'cronjob'` so the CronJob Drilldown's title gets the same "Investigate" button every other drilldown page has.

## 1.11.5

- Gave the `oc` row-action button the same purple-to-orange gradient border the Assistant's own "Investigate" button wears, so the two read as one matched pair of row actions instead of a branded button next to a plain one. Ported from `@grafana/assistant`'s own compiled styles rather than eyeballed, so the two stay identical.

## 1.11.4

- Reworked the row-action column introduced in v1.11.3, per feedback:
  - **`oc` instead of `kubectl`** throughout - this org runs OpenShift. Beyond the binary name, the commands now use the OpenShift-idiomatic spellings where they differ: `oc rsh <pod>` instead of `kubectl exec -it ... -- sh`, `oc adm cordon`/`oc adm drain` instead of the top-level kubectl verbs, `oc get events --field-selector involvedObject.name=...` instead of the newer `kubectl events --for` (which older `oc` builds don't have), and `oc describe project` for a namespace.
  - **One Action column instead of two.** On the Alerts page the "Investigate" and `oc` buttons now sit side by side in the single existing Action column; every other table's previously nameless icon column is now called "Action" too.
  - **A real button instead of a bare icon**: same shape and size as the Assistant's own "Investigate" button (secondary, solid, `sm`), with the clipboard icon and the label `oc`. Deliberately without the Assistant's purple/orange gradient border, which is its branding.
- Renamed `src/scenes/kubectlCell.tsx` to `ocCell.tsx` and its exports accordingly; the synthetic column's field is now called `action` everywhere, so the Alerts page's own Action field and every other table's use one shared helper.

## 1.11.3

- Fixed the Alerts page's "Firing Alerts" table having no drilldown links at all on its Cluster/Namespace/Pod columns. The Pod link needs the pod's owning workload (the Pod Drilldown's route is nested under it), which `ALERTS` carries no label for, so the table's query now attributes each pod-scoped alert to its workload in three mutually-exclusive branches: joined from `namespace_workload_pod:kube_pod_owner:relabel` where a record exists, derived from the pod's own name (`workload_type="pod"`) where it doesn't, and left untouched for node-/cluster-level alerts that have no `pod` label at all. Adds WORKLOAD and TYPE columns (both also needed to build the link), and links WORKLOAD to the Workload Drilldown too.
- Fixed the Workload Drilldown's CPU and Memory tabs' "Pods" tables having no link from the POD column to the Pod Drilldown - the Overview tab's own Pods table already had one. The URL prefix is passed in pre-built from the route params, since this table's frame excludes cluster/namespace/workload.
- Fixed all five of the Kubernetes home page's Efficiency tab tables ("Containers without resource requests / memory limits / CPU limits", "CPU/Memory over-requested containers") having no Cluster/Namespace/Pod/Workload links either - the same gap the Overview tab's "Issue details" table had before v1.11.2.
- Fixed the "Scheduling: Containers with CPU/Memory requests set" stat panel on all six Namespace/Workload/Pod Drilldown CPU and Memory tabs showing red at 100%. It was reusing `usageThresholds`, a *utilisation* scale where over 90% means "about to hit the ceiling" - but this is a coverage ratio where 100% is the goal. Now uses a new mirrored `coverageThresholds` (under 60% red, 60-90% orange, 90%+ green).
- Added a Workload Drilldown link to the `deployment` column on the Kubernetes home page's "Issue details" table ("Zero replica deployments" view) - that query returns a bare `deployment` label with no workload/workload_type of its own, so the link inlines `deployment` as the type segment.
- Extracted the Cluster/Node/Namespace/Workload/Deployment/Pod table-link overrides into one shared `applyEntityDrilldownLinks` helper (`src/scenes/drilldownLinks.ts`), now used by the Alerts table, the Kubernetes home page's Issue details table, and the Efficiency tab's tables, instead of a fourth copy of the same override block. Also breaks the `kubernetesOverviewScene`/`kubernetesEfficiencyScene` -> `clustersApp` -> `kubernetesPage` import cycles' link-related half.
- Added a **"Copy as kubectl"** column to the Namespaces, Workloads and Nodes list tables, the Workload and Node Drilldowns' Pods tables, and the Alerts table: an icon-only first column whose menu copies ready-to-paste kubectl commands for that exact row - describe/logs/YAML/events/exec for a pod, describe/logs/YAML/list-pods/events for a workload, describe/list-pods/cordon/drain for a node, describe/get-all/quotas/events for a namespace. The `--context <cluster>` flag is a best-effort convenience: a Prometheus `cluster` label and a kubeconfig context name are independent strings that only usually agree.
- Added **rollout and container-restart markers** as annotation layers on the Workload and Pod Drilldowns, drawn across every timeseries panel on all 7 tabs with a toggle in the page controls. Rollouts come from `changes(kube_<kind>_metadata_generation[...]) > 0`, restarts from `changes(kube_pod_container_status_restarts_total[...]) > 0`, following the shape Grafana's own Prometheus-annotations documentation prescribes. Neither will ever show in the local demo stack - its metrics file is served statically, so no counter in it ever changes; same limitation as the existing `rate()`/`increase()`-based panels.
- Added an **"Investigate" button to every Drilldown page title** (Cluster, Node, Namespace, Workload, Pod), opening the Assistant with that page's own entity as context. Previously the Assistant was only reachable from the Alerts table, so it disappeared exactly when you clicked through from an alert into the entity itself. The Alerts table's own Investigate prompt now also carries node/workload, and its Action column moved to the front of the table - it used to sit permanently off-screen behind horizontal scroll.
- Added a NODE column (linked to the Node Drilldown) to the Alerts table - the page has had a Node filter all along, but the table never showed which node a node-scoped alert was about.
- Removed 17 unused exports from `src/queries/prometheus.ts` (`countClusters`, `firingAlerts`, `clusterInventory`, `clusterCpuUsage`, `podPhases`, ...) - leftovers from an early iteration, superseded by the per-page `queries/*Queries.ts` files and with no remaining consumer.
- Moved the `SectionHeading` component into its own `src/scenes/sectionHeading.tsx`. It was declared identically in six files, and the Kubernetes home page's two scenes imported it from `clustersApp.tsx`, creating an import cycle for a three-line component.
- Fixed `App.test.tsx`, which had been failing since v1.7.0: it destructured the Clusters page out of `pages[0]`, but the Kubernetes home page was inserted ahead of it. Now looks the page up by title.

## 1.11.2

- Fixed the Kubernetes home page's "Issue details" table (the shared table behind every Availability/Stability/Infrastructure mini panel's "View detail" link) having no Cluster/Namespace/Pod column links at all, unlike every other table in this app - added the same native-table-link idiom already used elsewhere, applied via `matchFieldsWithName` so it safely covers whichever of the 12 swapped-in issue queries' differing label sets (cluster+node, cluster+namespace+pod, ...) is currently selected.
- Fixed the Clusters list table's "Alerts" column disagreeing with what the Cluster Drilldown's own alerts badge and the Alerts page could actually show after clicking through: the column's query was restricted to `alertname=~"(Kube.*|CPUThrottlingHigh)"` (plus an OR'd-in `GRAFANA_ALERTS` branch), while both of those only exclude `ArgoCDSyncAlert` and otherwise count every firing alert - simplified to match, same fix/reasoning the Nodes list's own "Alerts" column got in v1.11.1.

## 1.11.1

- Fixed the Nodes list table's "Alerts" column disagreeing with what the Alerts page could actually show after clicking through: the column's own count also joined in pod-scoped alerts attributed to the node via `kube_pod_info`, but the Alerts page's Node filter can only do a plain `node` label match with no way to replicate that join from a URL param (cluster/node were set correctly, alerts just never showed) - simplified to match, same fix/reasoning the Node Drilldown's own health banner already got.
- Fixed a phantom all-blank row at the bottom of the Nodes and Clusters list tables: `count`/`sum by (node)`/`by (cluster)` still emits an explicit empty-string group for input series missing that label entirely (a firing alert with no "node" label, a raw node-exporter series with no "cluster" label in the real environment) - the app-wide filter "All" value is `.*`, which matches an absent label too. Added `node!=""` to the Nodes list's own alerts query plus a `filterByValue` safety net on both tables.
- Fixed large empty gaps between panels on every Node Drilldown tab: the row wrapper around a tab's own fixed-height panel row was missing `ySizing: 'content'`, so it stretched to fill whatever vertical space was left in its column instead of hugging its children - only the Nodes page's own scenes had this (every other drilldown's tab files already set it consistently).
- Added a panel menu ("..." button, previously absent entirely on every panel in this app) with a single "Explore" item to every panel app-wide: clicking it opens Grafana Explore with that exact panel's queries, datasource, and time range prefilled, using `@grafana/scenes`' own `getExploreURL`. Wired via one `$behaviors` entry per scene rather than touching each individual panel-builder call.

## 1.11.0

- Built out the Node Drilldown's CPU, Memory, Network, and Storage tabs (previously placeholders), translated from a reference Grafana dashboard export: Pod-filtered efficiency stats, usage/distribution/alignment timeseries, and Pods tables on CPU/Memory; Bandwidth/Saturation (+ by-pod) on Network; PVC Storage Class/Bytes/Inodes/Status, PV Status, Throughput, and IOPS on Storage. Logs/Events stay placeholders - the reference dashboard has no Events tab and no configured Logs query, and the demo Elasticsearch data has no node-identifying field to filter by.
- Fixed the Overview tab's VCF/vSphere info card: `vcf_vcenter` now reads `kube_node_info`'s own `provider` label directly instead of a (non-existent) vSphere lookup, and `vcf_clustername`/`vcf_esx_host` use the actual 2-hop chain across two different `vsphere_vm_cpu_*` metrics - the previous single 3-hop self-join against one metric didn't match the reference dashboard's real query chain.
- Fixed the new CPU/Memory tabs' "Efficiency: Pod Usage/Requests (%)" panels, which the reference dashboard's own copy of divides by node capacity again (byte-for-byte identical to the neighboring "Distribution" panel) - now actually divides by the pod's own CPU/Memory requests, matching the panel's title.
- Added a `node` label to the demo dataset's `container_fs_{reads,writes}_{bytes_,}total` counters (previously absent entirely), fixing "No data" on the new Storage tab's node-scoped Throughput/IOPS panels.
- Added POD/WORKLOAD column links (to their own Drilldowns) to the Node Drilldown's new CPU/Memory tabs' Pods tables, and NODE column links (to the Node Drilldown) wherever still missing app-wide: the Workload Drilldown's own Overview Pods table, and the Cluster Drilldown's Overview/CPU/Memory tabs' own Nodes tables.

## 1.10.11

- Fixed the Workload/Pod Drilldown health banners showing an unlogically high "N firing alerts" count: `alertsSeverityCounts` sums the first numeric field off *every* frame it's given, but since 1.10.7/1.10.8 the same `healthRunner` also carries `ready`/`desired` (Workload) or `phase` (Pod) refIds for the pod-readiness severity check added then - those numbers were silently being added straight into the alert count/severity instead of just the real 'alerts' refId. Now scoped to `refId === 'alerts'` only, same as `NodeHealthBanner`'s own alert-frame filtering already did.
- Fixed the Pod Drilldown's health banner action button linking to the Alerts page without `var-pod` set, leaving the Pod filter empty after clicking through.
- Simplified the Node Drilldown's health banner alert count (`buildNodeAlertsSeverityQuery`) to a plain `node` label match instead of also OR-ing in pod-scoped alerts attributed to the node via a `kube_pod_info` join: the banner's own action button links to the Alerts page with just `var-nodes=<node>` in the URL, and that page's Node filter can only do the same plain match (no way to replicate a join from a URL param) - the richer banner count disagreed with what the linked-to page could actually show, e.g. "3 firing alerts" on the banner and an empty table after clicking through.

## 1.10.10

- Fixed every filter variable's "All" value (`allValue`) app-wide: `.+` requires at least one character, so `label=~"$var:regex"` silently excluded any series missing that label entirely even with "All" selected - confirmed live against Prometheus, a plain `node=~".+"` filter dropped a pod-scoped alert with no "node" label. Switched to `.*` (zero or more), which matches those too. Most likely explanation for the Alerts page's reported "any filter besides Cluster returns nothing" - `severity`/`namespace` aren't guaranteed present on every alert (some cluster/node-level or custom-rule alerts lack them), so narrowing to a real cluster+namespace could still zero out if the remaining alerts happened to lack a severity label, even though nothing was wrong with the cluster/namespace selection itself.
- Alerts page: the "Node" filter control existed but was never actually wired into any of the four queries (three summary panels + the table) - fixed. Added a new "Pod" filter alongside it, using the same direct `pod=~` match (ALERTS carries its own "pod" label). A "Workload" filter was deliberately left out - ALERTS has no "workload" label of its own, and joining one in (`namespace_workload_pod:kube_pod_owner:relabel`) would silently drop every alert lacking a matching pod-ownership record, i.e. the same class of bug being fixed here.

## 1.10.9

- Fixed the Node Drilldown's health banner always showing "Node is not ready": `buildNodeConditionQuery` matched `status=~"true|false|unknown"` for every condition, but kube-state-metrics emits one boolean-gauge series per condition *per possible status value* - so a perfectly healthy node still had a `condition="Ready"` row at value 1 (just with `status="true"`), and the banner's own `condition === 'Ready'` check couldn't tell that apart from a real `status="false"` outage. Split into two condition-appropriate status filters instead (`Ready` bad when `false`/`unknown`, any `*Pressure` bad when `true`), verified against live Prometheus data - now a healthy node's query is genuinely empty, matching what this function's own comment already claimed.

## 1.10.8

- Pod Drilldown's health banner now factors the pod's own phase into its severity too, same idea as the Workload Drilldown's ready/desired-based one from 1.10.7: `Pending` is a warning, `Failed`/`Unknown` is critical, combined with the existing alert-severity coloring by taking whichever is more severe - mirrors `podStatusColor`'s own phase tiers already used by the Overview tab's "status:" row.

## 1.10.7

- Workloads list table's "Pods" gauge (`readyDesiredPodsCell`) now has three states instead of two: all pods ready is green and full, some but not all ready is yellow and filled to the actual ready/desired fraction, and zero ready (including a genuine 0/0, scaled to zero) is red and *fully* filled instead of empty/grey - a completely down workload now reads as maximally alarming instead of looking neutral.
- Workloads list table also excludes `workload_type: "cronjob"`/`"configmap"` rows now, alongside `"job"` from 1.10.6.
- Workload Drilldown's health banner now factors pod readiness into its severity, not just real alerts: not all pods ready is a warning (yellow), zero ready is critical (red) - combined with the existing alert-severity coloring (now with a proper blue "info" tier for info-only alerts, previously indistinguishable from warning) by taking whichever is more severe. A workload with unready pods but no real alerts now reads "is not healthy" with a non-zero count on the action button instead of looking healthy.

## 1.10.6

- Added MEMORY LIMITS % to the Pod Drilldown's "Containers" table (Overview and Memory tabs), same value+percent+bar treatment as MEMORY/CPU REQUESTS.
- Workloads list table now excludes `workload_type: "job"` rows: Jobs are short-lived/completed-once objects whose replica/resource columns don't mean the same thing here as a long-running Deployment/StatefulSet/DaemonSet's, and only cluttered the list. Filtered client-side (`filterByValue`) the same way the workload-name filter already is, since `workload_type` is synthesized by the query's own `label_replace` calls, not a raw metric label a PromQL selector could filter on directly.
- Hardened the Workload Overview info card's "create date" query (`buildWorkloadCreatedQuery`) with `last_over_time(...[$__range])`, same defensive wrapping as every other single-sample instant lookup in this file - a plain instant query can miss the most recent scrape/evaluation cycle and return no data at all, showing "–" even though the object obviously exists.

## 1.10.5

- Fixed the Pod Drilldown's "Containers" table (Overview/CPU/Memory tabs): the CPU/MEMORY REQUESTS columns were plain values with no percent badge or color, same gap as the Workload Drilldown's own Pods tables fixed in 1.10.4. `podContainersTableQueries` only returns plain usage/requests values (no dedicated percent query), so usage-as-%-of-requests is now computed client-side (`calculateField`) and folded into the REQUESTS cell via `attachPercentField`/`requestUsageCell`, same value+percent+bar convention as everywhere else in the app.

## 1.10.4

- Fixed the Workload Drilldown's CPU and Memory tabs' own "Pods" table: the REQUESTS column was a plain value with no percent badge or color at all, unlike every other Requests column in the app - `workloadCpuScene.tsx`/`workloadMemoryScene.tsx` never attached `cpuAggPercent`/`memAggPercent` onto it via `attachPercentField`/`requestUsageCell`, instead showing that ratio as a fully separate standalone "USAGE/CAPACITY (P95, %)" column. Now combined into one value+percent+bar cell on REQUESTS, same convention as the Namespaces/Workloads list tables and the Overview tab's own Pods table - the separate column is gone, its value now lives in the REQUESTS cell.
- Fixed the Workload Overview tab's own "Pods" table: CPU REQUESTS' percent/color was silently broken (Requests % missing) because `cpuRequests` (`workloadOverviewQueries.ts`) was the only query in that table's query set with a differently-shaped output (extra `workload`/`workload_type`/`join_key` fields from an inner `label_join` + workload-attribution join) - the client-side `Value #cpuUsage / Value #cpuRequests` division desynced per row as a result, unlike the memory side (memUsage/memRequests/memLimits), which never had that mismatch. Simplified to the same plain `sum by (cluster, namespace, pod)` shape as its siblings - the workload-attribution join is redundant now that `$pod` is already correctly workload-scoped (see 1.10.2's `createPodFilterVariable` fix).
- The "Ephemeral Volume Usage" panel (Cluster/Namespace/Workload/Pod Drilldowns' own Storage tabs) now fixes its Y axis to 0%-100% (`setMin(0)`/`setMax(1)`) instead of auto-scaling to the data range, same as every other `percentunit` panel on these tabs.

## 1.10.3

- Fixed the Workload Overview tab's "ready replicas" and "create date" info card rows always showing "–": the `ready`/`desired`/`created` queries feeding it were plain instant Prometheus queries without `format: 'table'`, so their "Value" field never got disambiguated to "Value #<refId>" - `InfoCard`'s fieldName-based lookups silently found nothing. Same gotcha already fixed on the Pod Overview tab's own info cards (see the 1.10.0 entry below, which flagged this exact spot as still-latent at the time) - now applied here too.

## 1.10.2

- Fixed the real root cause behind the Workload Drilldown's CPU/Memory/Overview tabs showing pods from *other* workloads in the same namespace (not just the current one): `createPodFilterVariable` (`datasourceVariables.ts`), the hidden `pod` variable every one of those tabs builds via `{ workload }`, hardcoded `allValue: '.+'` - so with the variable's default "All" selection, `${pod:regex}` resolved to a match-everything wildcard regardless of the variable's own workload-scoped query, silently defeating it. The CPU tab's own "Pods" table happened to still look correct because its queries carry a redundant `namespace_workload_pod:kube_pod_owner:relabel{...workload=~"$workload"}` join of their own; the Memory tab's and the Overview tab's non-joined queries (`requests`/`memAgg`/`memAggPercent`, `cpuUsage`/`memUsage`/`memRequests`/`memLimits`/`infoWaiting`) had nothing else to fall back on and returned every pod in the namespace instead. `allValue` is now only set for the (currently unused) non-workload-scoped case, so "All" is built from the variable's own already-workload-scoped result list.
- Fixed a layout gap between the timeseries panels and the "Pods"/"Containers" table on the Workload and Pod Drilldowns' CPU and Memory tabs: the middle 3-panel row was missing `ySizing: 'content'` on its `SceneFlexLayout` (present on every other row, and already correct on the Namespace Drilldown's equivalent tabs), so it stretched to fill the column's remaining height instead of sizing to its own 300px panels, pushing the table down.

## 1.10.1

- Fixed the Workload Overview tab's "Pods" table showing far more rows than actual pods for workloads with multi-container pods: `memRequests`/`memLimits` in `workloadPodsTableQueries` (`workloadOverviewQueries.ts`) grouped by `(cluster, namespace, pod, container)` without summing across containers, unlike their `cpuRequests` sibling - the table's "merge" transformation then fanned out one row per container instead of one row per pod, repeating every other column's value on each. Both now wrapped in an outer `sum by (cluster, namespace, pod)`.
- Pod Drilldown's "Containers" table (Overview/CPU/Memory tabs) rebuilt on a new `podContainersTableQueries` (`podOverviewQueries.ts`): plain per-container instant values instead of reusing the Workload Drilldown's pod-level `quantile_over_time(0.95, ...)` queries, which carried no `container` dimension of their own and so repeated one inflated pod-level P95 number on every container row instead of a real per-container breakdown. New columns: CONTAINER, IMAGE_SPEC, CPU USAGE, CPU REQUESTS (CPU tab/Overview), MEMORY USAGE, MEMORY REQUESTS, MEMORY LIMITS (Memory tab/Overview) - plain values, no more request/percent bar cells on this table.
- All `PanelBuilders.timeseries()` panels app-wide (98 panels across 19 files) now set "Connect null values" to Always (`spanNulls: true`), matching the reference Kubernetes dashboards' own line behavior across scrape gaps.

## 1.10.0

- Added the Pod Drilldown page (`getPodDetailPage` in `src/pages/Pods/podsPage.tsx`), reached from the Workload Drilldown Overview tab's own Pods table - pod name + an orange "pod" badge title, "in cluster X" subtitle linking back to the Clusters Drilldown, and all seven tabs (Overview, CPU, Memory, Network, Storage, Logs, Events) built out with real content. CPU/Memory/Network/Storage reuse the Workload Drilldown's own queries verbatim (every one already carried a `pod=~"$pod"` filter) - `$pod` is substituted with this page's own single, already-known pod name directly instead of a live "every pod in the workload" variable, so no hidden Pod variable is needed at this level. Logs/Events reuse the same per-canonical-level Elasticsearch query shape as the Namespace/Workload Drilldowns, scoped by the pod's exact name (`orchestrator.resource.name`) instead of a workload-name wildcard prefix.
- Overview tab: "Pod information" heading, an alerts-derived health banner, two info cards (status/pod start time/number of restarts - colored by phase/restart-count tier; cluster/node/namespace), a "Pod optimization" section (CPU/Memory allocation/limits/requests/usage timeseries), a "Containers" table (combining the CPU/Memory tabs' own per-container columns into one - CONTAINERS/IMAGE_SPEC/CPU+Memory Requests+Usage), and a "Logs / Events" section with the same bar-chart toggle as the other Drilldowns' own Overview tabs.
- CPU/Memory tabs' own per-container tables renamed "Pods" -> "Containers": the identity column now shows the container name (previously the pod name, redundant now that the page is already scoped to one pod) with a new IMAGE_SPEC column: TYPE was dropped, and REQUESTS/USAGE-CAPACITY-% were combined into one value+percent+bar cell (`requestUsageCell`), same convention as the Namespaces/Workloads list tables.
- `InfoCard` (`clusterOverviewCards.tsx`) gained an optional per-row `color` callback (frames + live theme) for status/severity-tinted values - used by the Pod Overview tab's status/restart-count rows.
- Added `kube_pod_start_time` to the demo dataset (didn't exist before) for the Pod Overview tab's "pod start time" row, formatted as `YYYY-MM-DD HH:mm:ss` (`dateTimeAsIso`) per an explicit follow-up request, not the usual relative `dateTimeFromNow`.
- Gotcha found while building the Pod Overview tab's info cards: a plain instant Prometheus query's "Value" field is never disambiguated to `Value #<refId>` unless the query also sets `format: 'table'` - without it, `InfoCard`'s `fieldName`-based lookups (and label-derived columns like a status "phase") silently return nothing, even with multiple queries sharing one runner. This was already latent on the Workload Overview tab's own "ready replicas"/"create date" rows (still unfixed, out of scope for this change) - worth revisiting if that's reported as broken.
- Added the Node Drilldown page (`getNodeDetailPage` in `src/pages/Nodes/nodesPage.tsx`), reached from the Nodes list table's own Node column - node name + a "node" badge title, "in cluster X" subtitle, and Overview tab built out (CPU/Memory/Network/Storage/Logs/Events still placeholders). "Node information" heading, a new `NodeHealthBanner` (severity from `kube_node_status_condition` - Ready=false/unknown is an error, any `*Pressure=true` is a warning - fed by a separate alerts-by-severity query for the action button, unlike every other health banner here whose message and alert count come from the same query), three info cards (cluster/node/IP/OS image; kernel/kubelet/container runtime version, all from `kube_node_info`; vCenter/VCF cluster/ESX host, via a new chained PromQL self-join against `vsphere_vm_cpu_idle_summation` - not verifiable against the local demo stack, no vSphere source there), a "Node optimization" section (CPU/Memory capacity/limits/requests/usage timeseries, styled like the Cluster Drilldown's own - a node has a real capacity ceiling, unlike Pod/Workload), and a "Pods" table (POD/WORKLOAD/TYPE/NAMESPACE/STATUS/CPU+Memory Usage+Requests+Limits, same combined-cell convention as the Namespaces list table).
- Nodes list table's Node column now links to the new Node Drilldown.
- Two real bugs found and fixed while building the Node Drilldown: (a) `cluster:namespace:pod_cpu:active:*`/`cluster:namespace:pod_memory:active:*` recording rules had no `node` label anywhere in the demo dataset, so every node-scoped CPU/Memory requests/limits query returned nothing - added (additive only, mirrors each pod's existing `kube_pod_info` node assignment). (b) The given "Pods" table query set's `infoWaiting` query had no node filter at all (unlike every sibling query), so merging it in injected a phantom row for every Running pod cluster-wide instead of just this node's own pods; since its value was never surfaced as a column either way, dropped entirely rather than guessing the intended filter.

## 1.9.4

- Namespace Drilldown's Overview, CPU, and Memory tabs: the Workload column in each tab's "Workloads" table now links to the Workload Drilldown, same as the top-level Workloads table's own Workload column already did. `getNamespaceCpuScene`/`getNamespaceMemoryScene` now take the raw `cluster`/`namespace` values (not just their regex-escaped forms) to build the link.

## 1.9.3

- Fixed the Namespace Drilldown's "workloads:" info card row showing "–" since v1.9.2's EgressIP simplification: the "egress ip" row now goes to RQLite via a Mixed datasource, so Thanos receives the "info" query alone in its own sub-request again (Mixed dispatches each target to its own datasource's own request) - Prometheus only disambiguates a value field to `Value #<refId>` when a request has more than one query, so it's back to the bare `Value` name it had before "egress ip" shared a request with it.
- Cluster Drilldown CPU/Memory tabs: the "Namespaces" table's Namespace column now links to the Namespaces Drilldown, same as every other Namespace column in the app already did - this table was scoped to one cluster with no `cluster` column of its own to build the link from `${__data.fields.cluster}`, so the cluster name is inlined directly instead.

## 1.9.2

- Added the Workload Drilldown page (`getWorkloadDetailPage` in `workloadsPage.tsx`), reached by clicking a row on the Workloads table - workload name + a workload-type badge (Deployment/StatefulSet/DaemonSet/etc.) title, "in cluster X" subtitle linking back to the Clusters Drilldown, and Overview/CPU/Memory/Network/Storage/Logs/Events tabs (only Overview has real content so far, the rest are "coming soon" placeholders, same as the Namespace Drilldown's own tabs before they were built out). Overview tab: a "Workload information" heading, an alerts-derived health banner (`NamespaceHealthBanner`, now reusable with a `subject` prop) filtered down to just this workload's own pods via a join against `namespace_workload_pod:kube_pod_owner:relabel`, and two info cards mirroring the Cluster Drilldown's own two-info-box layout - Cluster/Namespace (linking to their own Drilldowns)/EgressIP on the left (reusing the Namespace Drilldown's RQLite-backed EgressIP resolution verbatim), Ready Replicas ("1 / 1")/Create Date/Workload Type on the right. Ready/desired and creation-timestamp queries read the exact kube-state-metrics metric for the workload's own kind directly (no OR-chain needed, unlike the Workloads table, since the exact identity is already known from the drilldown route) - added the underlying `kube_*_created` demo metrics (didn't exist in the demo dataset at all before). The Workloads table's own Workload column now links to this new page, same as its Cluster/Namespace columns already did.
- Generalized `InfoCard` (`clusterOverviewCards.tsx`) with an optional per-row `render(frames)` callback, for a value that's already known outright (e.g. cluster/namespace from a drilldown's own route params) or combines several fields (e.g. "ready / desired" replicas) - `fieldName` is now optional as a result.
- Workload Drilldown Overview tab, continued: a "Workload optimization" heading with two timeseries ("Workload CPU"/"Workload Memory", allocation/limits/requests/usage - same series styling as the Namespace/Cluster Drilldowns' own optimization charts, minus a "capacity" line since a workload has no resourcequota-style hard ceiling); a "Pods" heading with a table (POD/NODE/STATUS/CPU+MEMORY USAGE/REQUESTS/LIMITS, with CPU REQUESTS %/MEMORY REQUESTS %/MEMORY LIMITS % as their own colored columns, computed client-side via `calculateField` since the given queries have no dedicated percent queries of their own) - STATUS shows a waiting-container reason (e.g. ImagePullBackOff) in place of the plain pod phase when one exists; and a "Logs / Events" heading with the same per-canonical-level bar charts as the Namespace Drilldown's own Overview tab, scoped to this one workload via an `orchestrator.resource.name` wildcard clause (most log/event documents have no dedicated "workload" field). Most of these queries filter by pod rather than workload for the same reason - added a *hidden* Pod variable (every pod belonging to this one workload, via `namespace_workload_pod:kube_pod_owner:relabel`) since there's no picker on this page to expose it through, only a resolution mechanism the queries need. Extracted the Namespace Overview tab's own `LogsEventsLevelToggle` into a shared `src/scenes/logsEventsLevelToggle.tsx` (now takes `buildLogsQueries`/`buildEventsQueries` callbacks instead of a hardcoded cluster/namespace pair) so both pages' Overview tabs share the same toggle instead of duplicating its interval-calculation effect.
- Workload Drilldown Overview tab's "Pods" table: CPU/Memory Requests and their "% " columns now combine into a single value+percent+bar cell (`requestUsageCell`), same as the Namespaces/Workloads list tables - Memory Limits stays a separate plain+colored-percent column pair.
- Built out the Workload Drilldown's **CPU tab**: 3 stat tiles (Alerts: Firing / Scheduling: Containers with CPU requests set / Alignment: Usage/Requests), "Overview: Usage (vCPU cores)", "Distribution: Pod usage (cores, stacked)", "Alignment: Pod Usage/Requests (%)", and a "Pods" table (POD/TYPE/REQUESTS (CORES)/USAGE (P95)/USAGE-CAPACITY (P95, %)) - one level deeper than the Namespace Drilldown's own CPU tab (per-pod instead of per-workload, since this page is already scoped to one workload). New `workloadCpuQueries.ts`/`workloadCpuScene.tsx`.
- Built out the **Memory tab** the same way (`workloadMemoryQueries.ts`/`workloadMemoryScene.tsx`) - its own "Pods" table merges by `(cluster, namespace, pod, container)` rather than just `pod` (only its `timeline` query carries `workload`/`workload_type`/`image_spec`), given verbatim per the provided queries.
- Built out the **Network tab** (`workloadNetworkQueries.ts`/`workloadNetworkScene.tsx`): Network Bandwidth/Saturation (plain totals) and their "by pod" variants - no bare-pod/static-pod/replicaset fallback chain needed here (unlike the Namespace Drilldown's own Network tab), since the hidden Pod variable already resolves to exactly this workload's own pods.
- Built out the **Storage tab** (`workloadStorageQueries.ts`/`workloadStorageScene.tsx`), mirroring the Namespace Drilldown's own layout (Ephemeral Volume Usage → PVC Storage Class → Volume Bytes/inodes + "by workload (avg)" pairs → PVC/PV Status → Throughput/IOPS + "by pod" pairs) - fewer series on the Volume Bytes/inodes panels this time (no "filling up" alert-marker series were given). Fixed an apparent copy-paste typo in the given "IOPS by pod" Tx query (it reused `container_fs_reads_total` instead of `container_fs_writes_total`).
- Built out the **Logs tab and Events tab** - a single raw-log-line Log panel each with an "Only warn/error" toggle, same as the Namespace Drilldown's own dedicated Logs/Events tabs, scoped to this one workload via the same `orchestrator.resource.name` clause the Overview tab's bar charts use. Extracted `LogsTabLevelToggle`/`buildLogPanel` out of `namespacesPage.tsx` into a shared `src/scenes/logPanels.tsx` so both pages reuse one implementation. **All 7 tabs on the Workload Drilldown are now fully built out.**
- Simplified EgressIP resolution (Namespace and Workload Drilldown Overview tabs): dropped the OpenShift cluster-name datacenter-coordinate parsing and the application/substage RQLite indirection entirely - now a single direct RQLite CMDB query keyed by the plain namespace name (`buildEgressIpQuery`/`buildEgressIpQueryTarget` in `namespaceOverviewQueries.ts`), shaped to match the `g42-rqlite-datasource` plugin's own Panel JSON query model exactly (`rawSql`/`editorMode: 'code'` + its builder-mode scaffolding fields), confirmed against a real panel built with the plugin's own query editor. Namespace Drilldown's info card now combines its Thanos-backed "cluster"/"workloads" rows with the RQLite-backed "egress ip" row via Grafana's built-in Mixed datasource (`'-- Mixed --'`), so it stays one card instead of splitting into two. New `mixedDatasource()` helper in `queries/datasources.ts`.

## 1.9.1

- Workloads table: the Namespace column now links to the Namespaces Drilldown, same as the Cluster column already did.
- Cluster Drilldown's "Cluster information" card now reads the Provider field from `kube_node_info`'s own `provider` label instead of `provider_id` (a full `<scheme>://<node-id>` URI, previously stripped down via a regex `label_replace`) - a cleaner, more direct source now that the underlying metric carries a dedicated label for it.
- Namespace Drilldown Overview: the CPU/Memory requests quota cards now have a Panel Link (title-bar icon) and a Value Link (on the number itself) to the Resource Simulator, pre-filtered to that cluster/namespace - replacing the previous whole-card `onClick`, which wasn't a standard Grafana link affordance and duplicated what these two now provide.
- Namespace Drilldown Overview: the EgressIP row now resolves `environment_debeka_de` (the label `ovn_egressip_info` is actually matched on) via the org's RQLite CMDB instead of assuming it always equals the namespace name - the two can differ. Extracts datacenter coordinates (`dc_area`/`dc_tenant`/`dc_cluster`) from the cluster name, looks up the namespace's real `application`/`substage` application coordinates via two hidden RQLite query variables, and builds `environment_debeka_de` from those. Falls back to the namespace name directly when the cluster name doesn't follow the expected naming scheme.

## 1.9.0

- Added a Panel Link (a small link icon in the title bar, `PanelLinkTitleItem` in the new `src/scenes/panelLinks.tsx`) alongside the existing Value Link on the Kubernetes home page's Clusters/Nodes/Namespaces/Workloads stat tiles, so the whole panel - not just the value area - carries a visible way to navigate to the linked page.
- Extended the Kubernetes home page's Efficiency tab demo data with real pod+container-level CPU/Memory usage rows (previously only node-level aggregates existed), and a `canary-rollout-aws` container with no matching resource-requests row - all 4 stat tiles, both "waste by namespace" bar gauges, and all 5 top-50 tables now show real data instead of "No data"/zero.
- The Overview tab's shared "Detail view" table now shows a specific, reassuring sentence per issue type (e.g. "No containers have been OOMKilled.") instead of the generic "No data" box when a selected issue has zero rows.
- Namespace Drilldown: the Logs and Events tabs now have a real Grafana Logs panel each, populated with a raw Elasticsearch log-line query (as opposed to the Overview tab's aggregated bar charts) and their own "Only warn/error" toggle; the Overview tab's Logs/Events bar charts gained a Panel Link to their respective tab.
- Namespace Drilldown Overview tab: the CPU/Memory requests quota cards now stretch to match the "Namespace information" info card's height instead of leaving a visible gap below them.
- Namespace Drilldown: built out the CPU, Memory, Network, and Storage tabs (previously "coming soon" placeholders), pasted verbatim from Grafana's own Kubernetes Monitoring app. CPU/Memory/Storage add a Pod filter picker (`createPodFilterVariable`) the rest of the page doesn't have; CPU/Memory each get 3 stat tiles, an "Overview: Usage" timeseries, "Distribution"/"Alignment" by-workload timeseries, and a combined-meter-cell Workloads table (Memory's also has a Limits column); Network gets Bandwidth/Saturation timeseries (plain + by-workload); Storage gets Ephemeral Volume Usage, PVC Storage Class/Volume Bytes/Volume inodes (plain + by-workload), PVC/PV Status, and Throughput/IOPS (plain + by-workload).
- Fixed three real demo-data gaps/bugs surfaced while building the above: (a) `debug-shell`'s workload identity disagreed between two metrics (`namespace_workload_pod:kube_pod_owner:relabel` said `"debug-shell"`, `kube_pod_owner`-derived rows said `"debug-shell-aws"`/`"-gce"`), which silently split its Workloads-page row in two *and* made the new Network tab's "by workload" queries hard-fail with Prometheus's "many-to-many matching not allowed" - fixed by aligning both to the pod's own name, which also happened to fix the pre-existing split-row issue; (b) `kube_pod_spec_volumes_persistentvolumeclaims_info` (the join key nearly every Storage tab PVC panel needs) didn't exist in the demo dataset at all; (c) `kube_persistentvolumeclaim_info` was missing the `volumename` label the new "PV Status" panel joins on. Also added pod+container-level CPU/Memory *requests* rows (`cluster:namespace:pod_cpu:active:...`/`cluster:namespace:pod_memory:active:...`) and per-workload network/filesystem-throughput demo rows the new tabs' `container!=""`/workload-attribution-joined queries needed - as a side effect, the Namespaces/Workloads pages' CPU/Mem Requests figures now reflect the real sum of individual container requests instead of a disconnected, inflated namespace-total placeholder.
- Namespace Drilldown Storage tab: moved the Throughput/Throughput by workload/IOPS/IOPS by workload legends to the bottom, and removed the Pod filter entirely (picker, scene variable, and every `pod=~"$pod"` matcher stripped from the underlying queries).
- Namespace Drilldown CPU/Memory tabs: replaced the Pod filter with a Workload filter, positioned above the stat panels row - filters the Distribution/Alignment timeseries via a `workload=~"$workload"` PromQL matcher and the Workloads table client-side via `filterByValue`. `createWorkloadFilterVariable` (previously scene-variable-only, for the Workloads list page) now accepts optional literal `clusterRegex`/`namespaceRegex` overrides for pages without one, same pattern `createNamespaceFilterVariable` already had.
- Fixed the CPU/Memory tabs' "Overview: Usage" panels not responding to the new Workload filter - the underlying queries had no workload dimension at all (a flat per-container sum), unlike Distribution/Alignment which already joined against `namespace_workload_pod:kube_pod_owner:relabel`. Added the same workload-attribution inner join to all 6 (limits/requests/usage × CPU/Memory) queries.
- Added a new top-level "All Jobs" page (`src/pages/Jobs/jobsPage.tsx`), reached from the Kubernetes nav alongside Clusters/Namespaces/Workloads/Nodes/Alerts: Datasource/Cluster/Namespace filters and two tabs, Cronjobs (Cronjob/Cluster/Namespace/Schedule/Last Succeeded/Last Schedule/Next Schedule/Status) and Jobs (Job/Controlled-by/Cluster/Namespace/Type/Start/End/Duration/Pods-Completion), each a single table built from `kube_cronjob_*`/`kube_job_*` metrics. Cluster/Namespace columns link to the Clusters/Namespaces Drilldown pages; Cronjobs' Status column is plain colored text (Active/Suspended); Jobs' Pods/Completion column is colored by job status (green=complete, orange=running, red=failed) with a "Job status" legend above the table, matching Grafana's own Kubernetes Monitoring app. Added the underlying demo metrics (`kube_cronjob_info` and friends for the existing `infra-check`/`user-check` CronJobs; `kube_job_owner`/`_status_start_time`/`_status_completion_time`/`_status_failed` for the existing `db-migrate` Job) - none of these existed in the demo dataset before, so every panel would have shown "No data".

## 1.8.0

- Added the Namespaces Drilldown page (`src/pages/Namespaces/namespacesPage.tsx`), reached by clicking a row on the Namespaces table - same structure as the Clusters Drilldown: namespace name + "namespace" badge title, "in cluster X" subtitle linking back to the Clusters Drilldown, and Overview/CPU/Memory/Network/Storage/Logs/Events tabs (only Overview has real content so far; the rest are scaffolded placeholders).
- Namespace Overview tab: an alerts-derived health banner and badge (namespaces have no synthetic health-probe CronJobs like clusters do, so "healthy/degraded" is derived from firing-alert severity instead), an info card (cluster link, workload count link, an EgressIP row not yet wired to a metric - none exists in this codebase/demo data), two CPU/Memory requests-quota cards modeled on the Resource Simulator's own summary cards (linking back to it, pre-filtered to this namespace), a "Namespace optimization" section with capacity/limits/requests/usage/allocation timeseries for CPU and Memory, a per-workload table (Workload/Type/CPU+Mem Usage+Requests+Limits/Pods, using the same combined meter cells as the Namespaces list table and the same ready/desired Pods cell as the Workloads page), and a "Logs / Events" section with two stacked bar charts (grouped by `log.level`/`event.type`) reading from a new dedicated Elasticsearch datasource variable that's regex-filtered to just the three log-management datasources these panels target (the org has many other Elasticsearch instances configured). Level/type colors are matched case-insensitively and cover common abbreviations (e.g. "Err"/"Error"/"ERROR" all resolve to the same color) since the underlying log source doesn't use consistent casing.
- Wired the EgressIP info-card row up to a real metric: `ovn_egressip_info`'s `egressip_assigned_0` label, matched by the fixed `monitoring-addons` namespace label plus an `environment_debeka_de` label carrying the actual namespace (the OVN-Kubernetes metric's own label scheme, not this app's usual `namespace` label). Required generalizing `InfoCard` to search every query's frame for a row's field instead of only the first one, since the egressip query is a separate query from the namespace info query and isn't joined/merged into the same frame.
- Folded the alerts badge into the health banner itself, immediately after the message text, instead of a separate badge floating above it. Not built on `<Alert>`'s own `action` slot: that slot sits in a sibling `Stack` next to a title `Box` that's `flex: 1, minWidth: '50%'`, which pushes the action to the far right with a big gap and no prop to change it - `NamespaceHealthBanner` now reimplements Alert's visual language (severity-tinted background/border/icon via the same `theme.colors[severity]` tokens Alert itself uses) as one flex row instead, and one query now covers both the banner's message and the button.
- Widened the namespace info card to half the row (was 40%, quota cards were 30% each) - quota cards now take a quarter each.
- Rebuilt the CPU/Memory requests-quota cards to reuse the Resource Simulator's own summary-card CSS classes directly (exported `getStyles` from `ResourceSimulatorObject.tsx`) instead of a similar-but-separately-styled card, so the two are pixel-identical and won't drift apart over time.
- Reworked the Logs/Events bar charts to actually merge same-meaning level/type spellings into one series each ("ERROR", "Error", "Err", "ERR" all become a single "ERROR" bar) instead of only color-matching them while leaving them as separate series/bars. Each canonical level (ALERT/ERROR/WARN/INFO/DEBUG/TRACE/Other for logs; Normal/Warning/Error/notice/Other for events) is now its own Elasticsearch query with a Lucene `OR` clause covering every known spelling variant, rather than one query with a `terms` aggregation grouped by the raw field value.
- Added an "Only warn/error" switch under the Logs/Events heading that drops the queries down to just the ERROR/WARN (or Error/Warning) canonical-level ones. Implemented as a direct `SceneQueryRunner.setState()` + `runQueries()` call from a small stateful React toggle rather than a Grafana template variable, since `CustomVariable`'s CSV-based option parser isn't a good fit for Lucene clauses full of colons and parentheses.
- Both bar charts' time-bucket interval now follows the timepicker (via `@grafana/data`'s `calculateInterval()`, the same helper Grafana panels use internally for `$__interval`) with a 1-minute floor - confirmed against a live instance that Elasticsearch date_histogram's own interval setting has no `">1m"`/minimum-floor syntax of its own (`"auto"`, `"$__interval"`, and concrete durations are accepted; `">1m"` and `"$__interval_ms"` both 400), so the floor has to be computed client-side instead.
- Renamed the demo stack's Elasticsearch datasource to one of the three names the new Logs/Events datasource variable filters on (it previously had no matching datasource in the demo environment at all), and extended the Elasticsearch seed script to index `logmgmt.kind`/`k8s.cluster.name`/`k8s.namespace.name`/`log.level`/`event.type`-shaped documents (explicitly mapped as `keyword`, not Elasticsearch's default analyzed `text`, since the panels' aggregations need exact-match fields) so the two panels have real demo data to render instead of "No data".
- Removed the per-bar value labels from the Logs/Events bar charts (`showValue: VisibilityMode.Never`) - with a stacked bar per time bucket and several series, the numbers were cluttering the chart rather than helping.
- Redesigned the Workloads page's CPU/Memory columns to match the Namespaces page's combined value+percent+bar cells (`usageTierCell`/`requestUsageCell` via `attachPercentField`), replacing the previous separate "value" + "value %" column pairs - same CPU-Usage-by-Requests / Mem-Usage-by-Limits coloring convention as everywhere else this cell style is used.
- Built out the Kubernetes home page's Alerts tab (previously a "coming soon" placeholder): a single timeseries panel, "Firing alerts by cluster" (`count by(cluster) (ALERTS{alertstate="firing", cluster=~".*"})`), with the same per-panel comparison control as every other timeseries panel in the app. Removed the now-unused `getComingSoonScene` helper along with it, since nothing else referenced it.
- Matched the Overview tab's 6 top stat tiles' color to Grafana's own Kubernetes Monitoring app - pixel-sampled directly from its docs screenshot (`k8s-overview-overvw-tab.png`), the reference renders a distinctly teal-leaning gradient (`#1CC4D7`), not Grafana's standard named "blue" hue the tiles used before.
- Matched the "Deployed container images" table to the same reference: the "Containers" bar-gauge column now uses `FieldColorModeId.ContinuousBlPu` (a blue-to-purple gradient scaled by value) instead of a flat fixed blue, has a fixed 160px width so "Image spec" fills the remaining space (previously both columns auto-sized evenly), and its footer reducer changed from `count` (number of image rows) to `sum` (total containers across all images) to actually show a meaningful "Total" figure - confirmed via the schema that a table footer is purely driven by a field's own `custom.footer.reducers` config with no separate panel-level toggle needed, though it didn't visibly render in this environment's Grafana build despite being configured correctly (worth re-checking against a real instance).

## 1.7.0

- Added the plugin's own root/home page ("Kubernetes" — the app's nav parent one level above Clusters/Nodes/Namespaces/Workloads/Alerts in Grafana's left nav). It previously had no page matching the bare plugin URL and fell through to Scenes' built-in "Not found" fallback whenever the parent nav entry was clicked directly. It's a 3-tab page (Overview/Efficiency/Alerts) mirroring Grafana's own Kubernetes Monitoring app; Alerts stays a "coming soon" placeholder for now (see the standalone Alerts page for real alert data in the meantime).
- Built out the Overview tab: 6 linked stat tiles (Clusters/Nodes/Namespaces/Workloads/Pods/Containers), 3 sections of issue-count mini panels (Availability/Stability/Infrastructure — Zero replica deployments, Deployment rollout issues, Nodes not ready, Pods not ready, Restarting containers, OOMKilled containers, Pending pods, Image pull errors, Node pressure, Evicted pods, Pods unknown phase, Unschedulable nodes), a shared "Detail view" table that any panel's "View detail" link can re-point at its own query, and a Deployed container images table.
- Built out the Efficiency tab: 4 stat tiles (No Resource Requests/Limits, CPU/Memory Over-requested), CPU/Memory waste-by-namespace bar gauges, and 5 top-50 tables (containers missing resource requests/memory limits/CPU limits, containers over-requesting CPU/memory). Empty tables show a friendly sentence ("All containers have resource requests set.", etc.) instead of the generic "No data" placeholder, matching Grafana's own reference.
- Fixed the Deployed container images table showing a raw `Time` column and generic `image_spec`/`Value` field names with no sorting or bar visualization — now matches Grafana's reference styling (Image spec / Containers columns, descending-sorted gradient gauge bars, row-count footer).
- Added the per-pod/per-container demo metrics (`kube_pod_info`, `kube_pod_container_info`, `kube_pod_status_phase`, and several other kube-state-metrics) the new Overview tab's stat tiles and issue panels need — none of these existed anywhere in the demo dataset before, so every one of that tab's panels showed "No data" against the local demo stack.

## 1.6.0

- Added reusable Badge-styled "value + percent + bar" and "icon + tier-colored value" table cell renderers (`requestUsageCell`, `usageTierCell` in `src/scenes/tableCells.tsx`), generalizing the sibling-field-value-attach transform the Workloads Pods column already used, for reuse on the Namespaces page.
- Fixed the Workloads table showing a stray "Value #desired_pods" column. The `hideFrom: { viz: true }` field override used to keep it out of the table while its value stayed readable for the Pods cell doesn't actually work on Grafana's Table panel: `custom.*` field overrides are silently dropped unless the active panel type registers that property in its own field-config registry, and Table doesn't register `hideFrom` even though its own rendering code checks for it (confirmed by swapping it for `overrideDisplayName` on the same field, which did take effect). The desired-pods value is now attached directly onto the ready-pods field's own config instead, so the raw field can be fully removed from the table rather than merely hidden.
- Deduplicated the `usageThresholds` config (previously redeclared identically in Clusters, Nodes, Namespaces, and Workloads) into a single export in `tableCells.tsx`, imported everywhere it's still used.
- Restyled the per-panel timeseries comparison control (Clusters Drilldown, Alerts) as a small colored Badge pill - matching the Resource Simulator's own quota-card badges - instead of a plain secondary button.
- Split the Resource Simulator's ~20 pure formatting helpers out of the 2400-line `ResourceSimulatorObject.tsx` into their own module (`resourceSimulatorFormatters.ts`), and replaced the plain "No workload rows" text alert with a proper empty state (icon, title, description).
- Redesigned the Namespaces table's CPU/Mem Requests and Mem Limits columns from separate "value" + "value %" column pairs into single combined cells (value, percent badge, proportional bar), matching the Resource Simulator's own used/requested meter style. CPU Usage and Mem Usage are now colored (icon + text) by their respective requests/limits ratio too - Mem Usage specifically by the *limits* ratio (the hard OOM-kill ceiling) rather than requests (only a scheduling reservation), since that's the more meaningful "about to hit the wall" signal.
- Added the per-namespace CPU/memory request and limit demo metrics the Namespaces page's queries actually read (`cluster:namespace:pod_cpu:active:...`, `cluster:namespace:pod_memory:active:...`) - they were missing entirely from the demo dataset, distinct from the similarly-named `namespace_cpu:.../namespace_memory:...` metrics the Clusters Drilldown Overview page reads, so the new combined CPU/Mem Requests and Limits cells above had nothing to show until now.

## 1.5.0

- Added a None/hour/day/week-before comparison picker to every timeseries panel on the Clusters Drilldown (CPU/Memory/Network/Storage/Overview tabs) and Alerts pages. It's a header action on each panel individually, not a single page-wide control - each panel toggles its own comparison independently. Rendered as a small ghost-style button (styled to match Grafana Play's own "Predict CPU usage" panel-header button) that opens a compact dropdown menu, rather than the framework's default full toolbar control. Table-only pages (Clusters, Namespaces, Workloads, Nodes) don't get it, since there's no timeseries to compare. New timeseries panels added to the Drilldown/Alerts pages pick it up automatically via `PanelTimeRangeCompare` (`src/scenes/panelTimeRangeCompare.tsx`).
- All pages' time pickers now default to the browser's local timezone instead of UTC.
- Added a Workload filter to the Workloads page, alongside the existing Cluster/Namespace filters. Row-filters the table client-side by the `workload` field, since that field only exists after the queries' own `label_replace` calls and can't be filtered with a PromQL selector the way cluster/namespace are. Its dropdown is sourced from the same expression the table itself uses to derive "workload" - the previous source (`kube_pod_owner{owner_name=...}`) only carries that label for ownerless pods, so it came back empty for every Deployment/DaemonSet/StatefulSet/Job. Sent as a single-line, comment-stripped query wrapped in `query_result(...)`: Grafana's `query_result(...)` wrapper-detection doesn't span newlines, so the original multi-line formatted expression fell through to being sent as a raw `match[]` series selector instead (which only accepts plain selectors, not aggregations/`label_replace`/`OR`), producing "invalid parameter \"match[]\": ... unexpected \"(\"".

## 1.4.0

- Added the Namespaces page: a table across all selected clusters (Cluster/Namespace/Workloads/Alerts/CPU Usage/Requests/Requests%/Mem Usage/Requests/Requests%/Limits/Limits%) with the same usage thresholds and colored-icon cells as the Clusters/Nodes tables. Cluster links to the Clusters Drilldown page; Workloads links to the (still stub) Workloads page; Alerts links to the Alerts page, both pre-filtered to that cluster and namespace.
- Added the Workloads page: a table across all selected clusters/namespaces (Cluster/Namespace/Workload/Type/Pods/CPU Usage/Requests/Requests%/Mem Usage/Requests/Requests%/Limits/Limits%). Pods shows "ready / desired" with a proportional colored bar (green when caught up, red when short), matching Grafana Play. Unlike the Nodes/Namespaces tables, a workload's identity is cluster+namespace+workload+type (names repeat across namespaces), so this table merges its 10 queries by every field they share instead of a single join key.

## 1.3.0

- Added the Nodes page: a table across all selected clusters (Cluster/Node/Alerts/CPU Avg/Avg%/Max/Max%/Mem Avg/Avg%/Max/Max%) with the same orange/green/red usage thresholds and colored-icon cells as the Clusters table. Cluster column links to the Clusters Drilldown page; Alerts column links to the Alerts page pre-filtered to that cluster and node.
- Fixed the Alerts table's "Investigate" button sending Grafana Assistant a prompt with blank alert details (cluster/severity/alertname/namespace/pod/container). It looked up the table's ALL-CAPS display names (`CLUSTER`, `SEVERITY`, ...), but Grafana's rename transform only sets a field's display name, not its underlying name - the button now reads the original lowercase field names.

## 1.2.2

- Clusters Drilldown Overview: fixed the "Cluster information" info cards rendering at uneven widths (a long cluster name could force the left card wider than the right one even though both were flex-equal) by giving both cards an explicit 50/50 width and wrapping long values instead of letting them force extra width.

## 1.2.1

- Fixed cross-page variable propagation: navigating between top-level pages (Clusters, Namespaces, Workloads, Nodes, Alerts) with a cluster/namespace/node/severity/alertname filter always showed "All" on the destination page, regardless of navigation method (drilldown links, table links, or a hard reload).
- Fixed a related regression where a filter value could "leak" back into a page you never explicitly filtered (e.g. returning to the Clusters list after visiting a cluster-filtered Alerts page could incorrectly show only one cluster).

## 1.2.0

- Clusters Drilldown CPU tab: added "by Namespace" and "by node" sections (3 timeseries panels + a table each), with p95/Last-value legend tables and dashed capacity threshold lines.
- Rebuilt the Memory tab to match the CPU tab's structure (Efficiency stats, by-Namespace/by-node sections).
- Added a Network tab (bandwidth/saturation, cluster-wide and by-node) and a Storage tab (ephemeral volume usage, PVC/PV bytes and inodes, PVC/PV status, throughput, IOPS), replacing the old combined "Network Storage" placeholder.
- Removed the Logs, Events, and Alerts tabs from the cluster drilldown page.
- Added a new top-level Alerts page: cluster/node/namespace/severity/alertname filters, firing-alert breakdowns by cluster/namespace/severity, and a table with an "Investigate" action per alert that opens Grafana Assistant with a root-cause-analysis prompt and the alert's context.
- The Clusters table's Alerts column and a new "N firing alerts" badge on the Cluster Overview page now link to the Alerts page, pre-filtered to that cluster.

## 1.1.1

- Clusters Drilldown Overview: moved the Cluster Health banner between "Cluster information" and the info cards; added a link from the "nodes count" value to the Nodes page.
- Clusters Drilldown Nodes table and Clusters table: switched thresholds to orange (<60%)/green (60-90%)/red (>90%) and made all table columns left-aligned.
- Added a Nodes page (stub, variables `cluster`/`node`) and linked it from the Clusters table's Nodes column.
- Clusters Drilldown CPU tab: added `node`/`namespace` variables and three "Efficiency" stat panels (Requests/Capacity, Usage/Capacity, Usage/Requests) with sparkline graph mode, using the same orange/green/red thresholds as the tables.
- Fixed a stale-build issue where `plugin.json` nav entries (Namespaces/Workloads) silently dropped out of the app's left-hand navigation.

## 1.1.0

- Redesigned the cluster drilldown page with tabs (Overview, CPU, Memory, Network Storage, Logs, Events, Alerts).
- Overview tab: Cluster Health banner, custom cluster information/capacity cards, and a Cluster optimization section (CPU/Memory capacity vs. limits/requests/usage).
- Added stub Namespaces and Workloads pages, linked from the Overview tab.

## 1.0.0

Initial release.
