# Fointer Admin Panel Guide

This guide is for people who run Fointer. It covers every menu in the admin panel: what it shows, every action, and who is allowed to open it.

Member features (feed, communities, marketplace, messages) are in **User Guide**, the sidebar item directly under **Admin Guide**.

The panel is a separate site from the member app. Member accounts cannot sign in here. Admin accounts cannot use the member app.

---

## 1. Who can sign in

An account must have the admin role.

There are two kinds of admin:

| Kind | How you can tell | What they see |
| --- | --- | --- |
| **Super admin** | Marked super, or an older admin account that was never given a tab list | Every menu, including **Admin Management** |
| **Limited admin** | Explicitly not super, with one or more assigned tabs | Only those tabs, plus **Profile** |

Rules:

- **Profile** is always available, even if it was not checked when the account was created.
- **Admin Guide** and **User Guide** are always in the sidebar. User Guide sits directly under Admin Guide. Neither is a permission tab.
- **Admin Management** cannot be given to a limited admin. The panel rejects it: “Cannot grant Admin Management tab to a limited admin.”
- A new or edited limited admin must have at least one tab.
- Opening a menu they do not have sends them to the first menu they do have.
- After login the panel tries User Management. If they do not have that tab, it sends them to their first allowed menu.

An admin cannot ban their own account: “You cannot ban your own account.”

Only a super admin can ban, warn, or change the status of another admin:

- “Only a super admin can change another admin's status.”
- “Only a super admin can ban an admin account.”
- “Only a super admin can warn an admin account.”

---

## 2. Sign in

Path: `/login`. Not a sidebar item.

Hero: **Fointer / Admin**. “Secure access for platform administrators only. Member accounts cannot sign in here.”

Form title: **Admin sign in**. “Use email/password or a linked Google / Facebook account. There is no self-serve account creation on this portal.”

| Field | Notes |
| --- | --- |
| **Email Address** | Placeholder `admin@fointer.com` |
| **Password** | Show and hide |

**Sign in**. Or **Facebook** / **Continue with Google**.

A successful login that is not an admin is rejected: “This portal is for administrators only.” New admins are created only by a super admin under Admin Management.

---

## 3. Panel layout

- Logo
- Theme toggle
- **Notifications** bell
- Avatar: desktop opens **Profile**; mobile opens the menu
- **Logout**
- Sidebar of the menus you are allowed to use

Badges refresh about every 60 seconds on **Support Tools**, **User Support Management**, **Feedback**, and **Reporting & Analytics**. A badge shows the count, or **99+**.

### Menus

Checkbox names in Admin Management sometimes differ from the sidebar. Both are listed.

| Sidebar | Tab id | Checkbox name, if different |
| --- | --- | --- |
| User Management | `users` | |
| Community Management | `communities` | |
| Channels Management | `channels` | |
| Live Events Management | `commentary` | |
| Watch Groups Management | `watchgroups` | |
| Content Management | `moderation` | Content Moderation |
| Marketplace Management | `marketplace` | Marketplace |
| Free Listings | `freelistings` | |
| Stores Management | `stores` | Stores |
| Sponsorships Management | `sponsorships` | |
| Subscriptions & Ads | `subscriptions` | |
| Referrals Management | `referrals` | Referrals |
| Reporting & Analytics | `analytics` | |
| Warnings Management | `warnings` | Warnings |
| Support Tools | `support` | |
| User Support Management | `usersupport` | |
| Feedback | `feedback` | |
| Banner Management | `banners` | |
| Broadcast Management | `broadcasts` | |
| Admin Management | `admins` | Not in the checkbox list. Super only. |
| System Settings | `settings` | |
| Profile | `profile` | Always available |

### What each tab is allowed to do on the server

- **Community Management** can administer communities.
- **Community Management** or **Content Management** can view and delete private community content.
- **Marketplace**, **Free Listings**, **Stores**, **Watch Groups**, **Live Events**, and **User Management** each match their own area.
- Storefront actions are allowed for **Stores** or **Marketplace**.
- Admin notifications that are not mapped to a tab go to super admins only.

---

## 4. Download CSV

Where a screen has **CSV**, the dialog is **Download CSV**.

“Pick how many rows, which dates, and which columns. Page search still applies.”

| Control | Choices |
| --- | --- |
| **How many** | Latest 20, Latest 50, Latest 100, All |
| **When** | Any time, Last 7 days, Last 30 days, Last month, This month |
| **Order** | Recent first, Oldest first |

**Select all**, **Clear**, **Cancel**, **Download**. If the filter matches nothing: “Nothing to download for this selection.”

---

## 5. Warning policy (used in several menus)

Configured in **System Settings**, then used from User Management, Content Management, Marketplace, Free Listings, Reports, and Warnings.

- **Max warnings before ban**: 1–20. Default 3.
- **Auto-ban when the warning limit is reached**

The warn dialog:

- **Warning message** — required, up to 2000 characters. Placeholder: “Explain the policy violation clearly…”
- **Cancel**
- **Send warning**, or **Warn & ban** when this warning reaches the limit

Copy on the dialog:

- “Current warnings: N / M”
- “This warning will auto-ban the account.”
- “Auto-ban at N warnings.”
- “Auto-ban is off; ban manually if needed.”

Warnings are a log. Nothing in the panel removes a warning that was already sent.

---

## 6. User Management

Sidebar: **User Management**. Page title: `Users ({count})`.

Cards, not a table. Each card shows avatar, username, role, status (**Active**, **Suspended**, or **Banned**), warning count (“N warn” / “N warns”), display name, email, and **Joined** date.

### Filters

**All**, **Active**, **Banned**, **Users**, **Moderators**, each with a count.

Search: “Search by name, username, or email…” (press Enter).

**Sort by date joined**: **Newest users first**, **Oldest users first**.

25 people per page. **Prev** / **Next**. “Page N of M”.

Empty: “No users match this filter.” / “No users in this filter”.

### Actions

- Open the card for User Detail
- **Warn** — hidden if the person is already banned, or if they are an admin and you are not a super admin. Source recorded as `admin_panel`.
- **Ban** — same visibility rules. Disabled on your own account. Sets status to banned.
- **Activate** — shown when status is not active. Sets status to active.
- **CSV** — Username, Display name, Email, Role, Status, Warnings, Joined
- **Refresh**

There is no Suspend button. **Suspended** only appears if the account is already in that state.

Toast after a status change on the detail page: “User banned.” / “User activated.”

### User Detail (`/users/:id`)

**Back to users**. Header: name, `@username`, email, role, status, warning count, joined date, how many communities they own, how many listings they have. The same **Warn**, **Ban**, and **Activate** rules apply.

If the page fails: **Could not load user** and **Retry**, or “User not found.”

**Owned Communities** (`N`): name, type, member count. Opens Community Detail. Needs the Communities tab. Empty: “No owned communities. Communities this user creates will show here.”

**Marketplace Listings** (`N`): title, status, category, price. Opens the listing. Needs the Marketplace tab. Empty: “No marketplace listings for this user.”

---

## 7. Community Management

Sidebar: **Community Management**. Page title: `Communities ({count})`.

### Filters

**All**, **Public**, **Invite**, **Request**, with counts. Search: “Search by community name…” (debounced). 25 per page. **Prev** / **Next**.

### Card

Cover or initial, name, type (**Public**, **Private-Invite**, **Private-Request**), description, member count, owner username.

- Open the card for detail
- **Delete** — **Delete community?** “Are you sure you want to delete {name}? This cannot be undone.” Toast: “Community deleted.”

**CSV**: Name, Type, Description, Members, Owner username, Owner name, Channel, Subchannels, Created. **Refresh**.

Empty: “No communities match your filters.” / “No communities found.”

### Community Detail (`/communities/:id`)

**Back to communities**. Badge: **Admin View**.

**Refresh**, **Edit**, **Delete**. Delete title: **Delete Community**. “Are you sure you want to delete {name}? This action cannot be undone.”

Left side: cover, **Description** (“No description available.” if empty), **Members (N)** with **Show** / **Hide**. Each member has a name, `@username · {role}`, and **View profile** (needs User Management). If there are moderators: “Active moderators: …”.

Right side, **Community Overview**: **Type**, **Members**, **Posts**, **Owner**, **Channel** (opens Channels search), **Subchannels (N)** (first two, then **View more (N)** / **View less**; each opens Channels on the Subchannels tab), **Rules** (first five, then view more), **Tags** as `#{tag}`, **Gallery Images** (clicking one swaps the cover preview).

Empty: “Community not found.”

**Community Posts** has a **Latest** chip (newest first). A card shows author, time, title, text, media, likes, and comments. Opening it uses the member post screen. Edit and delete there appear only when the server says this viewer can edit or delete. The dedicated delete and ban tools are under Content Management.

### Edit Community

| Field | Notes |
| --- | --- |
| **Channel (Primary)** | Shown as **Locked**. “Channel Assigned” if missing. |
| **Subchannels** | Maximum 5. “Select subchannels” / “N subchannel(s) selected” / “Loading subchannels...” / “No subchannels available for this channel.” |
| **Primary Cover Image** | “Upload from system”, **Remove cover** |
| **Gallery Images** | Count and maximum, **Add**, remove |
| **Name** | Required |
| **Description** | |
| **Rules** | |
| **Tags (comma-separated)** | Placeholder “finance, startups” |
| **Type** | **Public**, **Private-Invite**, **Private-Request** |

**Save Changes** or **Cancel**.

---

## 8. Channels Management

Sidebar: **Channels Management**. Page title: **Channels**. “Manage channels and subchannels used when creating communities.”

`/subchannels` redirects to `/channels?tab=subchannels`.

Tabs: **Channels** (count), **Subchannels** (count).

Search: “Search by channel or subchannel…” or “Search by subchannel or channel…”. Filtering happens in the browser. A `channelId` in the address limits the subchannel list.

### Channel card

Icon, name, “N active communities”, “N subchannels”, time, and subchannel chips or “No subchannels yet”. **Edit channel**. Channels cannot be deleted from this screen.

### Subchannel card

Name, parent or **Unassigned**, active community count, time. **Edit subchannel**.

**Create** is on both tabs. Creating a subchannel is disabled with “Create a channel first” when no channel exists.

Empty states:

- “No channels yet. Create one to get started.” plus **Create channel**
- “No channels match your search.”
- “Create a channel first, then add subchannels.”
- “No subchannels yet…” plus **Create subchannel**
- “No subchannels match your search.”

### Create Channel / Edit Channel

**Channel name** (“e.g. Sports”), an icon picker, **Cancel**, **Create** or **Save**.

### Create Subchannel / Edit Subchannel

**Parent channel**, **Subchannel name** (“e.g. Cricket”), **Cancel**, **Create** or **Save**.

**CSV** can export the current filtered lists:

- **Channels**: Channel, Icon, Active communities, Subchannels, Created
- **Subchannels**: Subchannel, Channel, Active communities, Created

**Refresh** reloads the page.

Members pick 1–5 of these subchannels when they create a community. They request missing ones through Support Tools.

---

## 9. Live Events Management

Sidebar: **Live Events Management**. Page title: **Live Events**. “Monitor commentary rooms, remove messages, end or delete events.”

Filters: **All**, **Live**, **Ended**, with counts.

Search: “Search by title, community, host…” (also matches category, access, and status).

There is no create button and no CSV. Members start events in the app.

### Card

**Live** or **Ended**. Category: **Sports**, **Entertainment**, **News**, custom text, or **Custom**. Access: **Public** or **Community-restricted**. Mode: **Video call**, **Audio call**, or **Commentary**. Time, title, community or “Unknown community”, “Host {username}”, message count. If it has ended: “Ended {time}”.

### Actions

- **Messages** — up to 300. Title plus “Moderate commentary messages”. Each line has author, text, time, and **Remove message**. Empty: “No messages in this event.”
- **End** — only while live. Confirm: `End live event "{title}"?`
- **Delete** — `Delete "{title}" and all commentary messages? This cannot be undone.`

Empty list: “No live events found.”

Member-side limits (for context): title 160 characters, custom category 60, chat 1000 characters, up to 6 people in the call.

---

## 10. Watch Groups Management

Sidebar: **Watch Groups Management**. Page title: **Watch Groups**. “Moderate chat rooms — remove messages or participants, delete groups.”

Filters: **All**, **Public**, **Private**, with counts. Search: “Search by name, owner, type…”.

### Card

Type **public** or **private** (lock icon on private), “Owner {username}”, time, name, `{participants}/{max}`, message count.

- **Manage**
- **Delete** — `Delete "{name}" and all chat messages? This cannot be undone.`

Empty: “No watch groups found.”

### Manage

“Moderate messages and participants”. Tabs are labeled **messages** and **participants**.

- Trash on a message removes it. Up to 300 messages. Empty: “No messages.”
- A participant shows their role. **Remove participant** is hidden for the owner. Confirm: “Remove this participant?” Empty: “No participants.”

The highest number a member can set is **Watch Group Max Capacity** in System Settings (2–200). Members still cannot set a room below 2.

---

## 11. Content Management

Sidebar: **Content Management**. Page title: **Moderation**. “Review posts and comments. Delete content or ban authors.”

Tabs: **Posts** (count), **Comments** (count). Switching tabs clears search.

**Search**. Placeholders: “Search posts by title or text…” / “Search comments…”.

Posts can be scoped to **All**, **Community**, or **Public**, with counts. 20 per page, then **Load more**.

### Post card

Community name or **Public**, author, time, **Banned** if the author is banned, title or **Untitled**, text, likes, comments, thumbnail.

**Review**, **Warn**, **Ban** (only if the author is not banned and you are allowed to moderate them), **Delete**.

### Comment card

Community, **Post**, or **Orphaned**. **Reply** if it is a reply. Author, time, **Banned**, text, “on {post title}”. Same **Review**, **Warn**, **Ban**, **Delete**.

### Review

Title: “post details” or “comment details”. Community, or “Public post” / “Comment”. **View user**. “On post: …”. Body or “No body text.” Media.

Footer: **Warn author**, **Ban author**, **Delete**.

Confirms:

- Ban: `Ban {name}? They will not be able to sign in.`
- Delete comment: **Delete comment?** “This comment and its replies will be permanently removed.”
- Delete post: **Delete post?** “{title} and all of its comments and likes will be permanently removed.”

Warn from this screen is recorded with source `moderation`.

Empty: “No posts to moderate.” / “No comments to moderate.”

---

## 12. Marketplace Management

Sidebar: **Marketplace Management**. Page title: **Marketplace**. “Moderate listings and review reported conversations.”

Tabs: **Listings**, **Reported chats**.

### Listings

Filters: **All**, **Active**, **Sold**, **Draft**, **Hidden**, **Removed**, with counts.

Search: “Search listings...” (submit applies it). Checkbox: **Reported only**.

Card: title, price (or **Free**), status, seller username, seller status in red if the account is not active, “N report(s)” when reports are pending, time, thumbnail.

Actions:

- **Edit**
- **Remove** — not shown if already removed. `Remove "{title}" from marketplace?`
- **Restore** — if removed or hidden
- **Warn seller**
- **View**

Empty: “No listings found.”

### Reported chats

Each row shows the reported user, “Reason: {reason}”, details, and **Review messages**. Empty: “No reported conversations.”

The modal **Reported conversation** lists author, time, and text, or “No messages loaded.” It is read-only. Acting on the person is done from Users, Warnings, or Reports.

### Listing detail (`/marketplace/:listingId`)

**Back to marketplace**. **Edit listing**. Gallery or “No media”. Status, “N pending report(s)”, title, price, category, condition, location, time, description.

**Seller**: name, `@username`, email, phone, “Account status: …” if not active, **Open seller in User Management**.

### Edit listing

| Field | Rules |
| --- | --- |
| **Title** | Required |
| **Description** | |
| **Price** | Required, minimum 0 |
| **Status** | **Active**, **Sold**, **Draft**, **Hidden**, **Removed**. Admins can set Hidden and Removed. Sellers cannot. |
| **Condition** | **New**, **Like New**, **Good**, **Fair**, **Poor** |
| **Category** | Free text. Display labels used in the app: Electronics, Vehicles, Furniture, Clothing, Sports & Outdoors, Books & Media, Toys & Games, Home & Garden, Health & Beauty, Services, Other. |
| **City**, **State**, **Country** | |
| **Photos** | Maximum 8 images |

**Cancel**, **Save changes**.

Sellers can edit their own listing only inside the edit window from System Settings. After that they can still change status among Active, Sold, and Draft. Admins are not limited to that window on this screen.

Fointer does not take payment for the item itself. The only marketplace charge is an optional promotion fee, configured under Sponsorships.

---

## 13. Free Listings

Sidebar: **Free Listings**. Page title: **Free Listings**. “Review, edit, remove, and restore free listings separately from Marketplace.”

Status chips use the raw words: **all**, **active**, **sold**, **draft**, **hidden**, **removed**, plus counts.

Search: “Search free listings...”. **Reported only**.

Actions match Marketplace: **Edit**, **Remove** (`Remove "{title}" from Free Listings?`), **Restore**, **Warn seller**, **View**. Price always shows **Free**.

Empty: “No free listings found.”

Detail: `/freelistings/:listingId`. Same editor, except **Price** is hidden and saved as 0. **Back to free listings**. Toast: “Free listing updated.”

---

## 14. Stores Management

Sidebar: **Stores Management**. Page title: **Stores**. “View each storefront, its owner, and suspend or restore it. Stores are free in this release.”

Filters: **All**, **Active**, **Suspended**. Search: “Search name or link” (debounced). Loads 50.

Each row: name, `/store/{slug} · {owner}`, “N active”, status `active` or `suspended`.

- **Suspend** — `Suspend {name}? Shoppers will no longer see it.`
- **Restore** — no extra confirm

Empty: “No stores found.” / “Loading stores”.

You cannot create, edit, or delete a store here. Members do that in the app. A suspended store shows **Suspended** on the owner’s store list.

---

## 15. Sponsorships Management

Sidebar: **Sponsorships Management**. Page title: **Sponsorships**. “Manage promotion packages, placements, purchase reports, and community earnings.”

Header: **Paid GMV**, and **Purchase mix** counts for Paid, Pending, Failed, Refunded. “Commission rate: N%”.

Sections:

- **Packages** — “Create and manage promotion offers”
- **Purchases & placements** — “Review payment and live status”
- **Earnings & commission** — “Community owner ledger and rate”

**CSV**: **Packages** (Package, Price, Currency, Duration days, Status, Placement) and **Purchases**. **Refresh**.

### Packages

**New package** / **Close form**.

**1. Basics** — “Name, fee, duration and whether sellers can buy this offer.”

| Field | Rules |
| --- | --- |
| **Package name** | Example “e.g. Starter / Medium / Full” |
| **Price** | |
| **Currency** | |
| **Duration (days)** | 1–365 |
| **Status** | **Active (buyable)** or **Inactive (hidden)** |

**2. Where it shows** — “Enable at least one.”

- **Top placement (above browse results)**
- **Sponsored section block**
- **Sponsored badge on card**
- **Sort priority (higher = earlier among sponsored)** — 0–1000

If none are checked: “Pick at least one visibility option or the package cannot be saved.”

**3. Geolocation (optional)** — “Blank = global package…”. **Countries**, **States**, **Cities**, each “(comma-separated; blank = all)”. Placeholder: “Leave blank for global”.

**4. Community placement (optional)**

- **Require seller to pick a community (for owner commission)**
- **Limit to these communities (optional — empty = any)**. “No communities found yet.” if the list is empty.

**Cancel**, **Create package** / **Save package**.

The catalog is **Sponsorship packages**. A card shows status, price, “one-time promotion fee”, duration, **Placement benefits**, “Priority N marketplace visibility”, and either “Community attribution required” or “Any community or platform-wide”.

Actions: **Edit package**, **Deactivate** (only while active), **Delete** (title “Delete only if no paid history”).

Empty: “No packages yet” / “Create your first package…”. There is also a **Create a package** card.

**Delete sponsorship package?** If the package has purchase history, the dialog becomes **Cannot delete — deactivate instead**, and the confirm is **Deactivate**. Paid and pending records stay for reports and commission.

### Purchases and active sponsorships

Sub-tabs: **Purchases**, **Active placements**.

**Purchases** columns: **Listing / buyer**, **Package / fee**, **Community** (or **Platform-wide**), **Payment**, **Window** (start “to” end). “Ref: {provider id}”. Missing records say “Listing unavailable” / “Buyer unavailable”.

**Active placements**: “Paid listings currently visible in their configured marketplace placements.” Columns: **Listing**, **Community**, **Placement**, **Expires**. Empty: “There are no active sponsorships right now.” This tab is read-only.

A seller with a pending checkout cannot start another boost for up to 2 hours. They finish it with **Complete payment** or **Continue promote checkout** on My listings.

### Earnings and commission

**Community commission**. “Default is 20% of the boost fee. Platform-wide promotions (no community selected) = no owner cut.”

**Commission percent (0–100)**. **Save commission**. “Applied when Flutterwave confirms payment. Ledger only — payouts are not automated.”

**Top earners** — “Community owners ranked by earned commission (all-time ledger).” Empty: “No owner earnings yet.”

**Top communities**. Empty: “No community earnings yet.”

**Community owner earnings ledger**: **Community**, **Owner snapshot**, **Gross**, **Rate**, **Commission**, **Status**. “Refunded payments reverse the ledger row; payouts are not automated.”

Owners see the same earnings on **My listings** in the member app. Paying them is outside the product.

---

## 16. Subscriptions & Ads

Sidebar: **Subscriptions & Ads**. Page title: **Subscriptions & Ads**.

> Monthly ad-free plan, subscriber visibility, and third-party ad placement controls (AdSense or custom image/video). Provider secrets stay in server environment variables.

**CSV**:

- **Subscribers** — Username, Display name, Email, Status, Ad-free, Period end, Platform, Provider, Plan
- **Transactions** — Username, Email, Status, Amount, Currency, Provider reference, Created

**Refresh**.

### Integration status

Dots show ready or missing setup:

- **Web / Flutterwave ready** or **needs FLW keys**
- **Android / Play ready** or **needs Play credentials**
- **iOS / App Store ready** or **needs Apple API key**
- **Web ads configured**, or **needs active campaign**, or **needs AdSense client/slots**

Keys themselves are not typed into this form. They live in server environment variables.

### Subscription plan

| Field | Notes |
| --- | --- |
| **Name** | Shown to members |
| **Price** | |
| **Currency** | |
| **Billing period (days)** | Members see “{currency} {price} / {days} days” |
| **Google Play product id** | Android |
| **Apple product id** | iOS |
| **Flutterwave payment plan id (optional recurring)** | Web |
| **Description** | |
| **Plan active** | Uncheck to stop new checkouts. Members then see “No active plans are available.” |

**Save plan**.

What members see: **Ad-Free Subscription** hides designated display ads. Organic posts, messages, and sponsored listings stay. They can **Cancel renewal** and keep access until the period ends.

### Advertising placements

“Third-party display ads only… Sponsored Marketplace Listings stay under Sponsorships.”

**Web provider**: **None**, **Google AdSense**, or **Custom image / video**.

If AdSense: **AdSense client id (ca-pub-…)**, and a placeholder **AdSense slot id** on each enabled placement.

Checkboxes:

- **Enable Home feed**
- **Enable Community feed**
- **Enable Marketplace browse**
- **Enable Feed banner**

Custom creatives are managed per campaign, not in this block. **Save ads settings**.

### Ad campaigns

Shown only when Web provider is **Custom image / video**.

“Run multiple image/video ads at once. Leave location/age/gender empty for everyone; fill them to target. Higher priority wins when several campaigns match. {N} active.”

**New campaign**.

Table columns: **Campaign**, **Status**, **Placements**, **Targeting**, **Priority**, **Creatives**, **Actions**. Row actions: **Edit campaign**, **Delete campaign**.

Editor:

| Field | Notes |
| --- | --- |
| **Name** | |
| **Status** | **Active**, **Paused**, **Ended**. A new campaign starts **Paused**. |
| **Priority** | Higher wins when several match |
| **Weight** | |
| **Placements** | The same four as above. Default is Home feed. |
| **Countries** | Comma-separated. Blank = all. Placeholder “Nigeria, Ghana”. |
| **States** | Blank = all |
| **Cities** | Blank = all. Placeholder “Lagos, Abuja”. |
| **ZIP / postal codes** | Blank = all |
| **Age ranges** | None selected = all. Bands: 13–17, 18–24, 25–34, 35–44, 45–54, 55–64, 65+ years. |
| **Genders** | None selected = all. **Male**, **Female**, **Other**. |
| **Starts at** / **Ends at** | Optional |
| **Creatives** | **Add creative**. **Upload image / video**. Rotation **Weight**. **Remove**. **Click URL (https://…)**. **Alt text**. **Notes**. |

**Create campaign** / **Save campaign**.

Ad-free subscribers do not see these placements. Sponsored listings are unaffected.

### Subscribers and payments

**Subscribers** (up to 40): **User** (link), **Status**, **Ad-free** Yes/No, **Period end**, **Platform**. Empty: “No subscribers yet.”

**Payment / subscription records** (up to 40): **User**, **Status**, **Amount**, **Provider ref**, **Created**.

Use **CSV** when you need more than the 40 rows on screen.

---

## 17. Referrals Management

Sidebar: **Referrals Management**. Page title: **Referrals**. “Attribution history for invite links and codes. Qualified = email verified.”

Stats: **Total attributions**, **Qualified**, **Pending verify**.

### Assign referral

“Link a user who signed up without a code under another user’s invite. Only works if the referee has no referrer yet.”

| Field | Placeholder |
| --- | --- |
| **Referrer (username or code)** | “@username or CODE” |
| **Referee (username)** | “@username” |

**Assign**. Confirm: `Assign @{referee} under {referrer}? This cannot be changed later.`

You cannot edit or delete an attribution after it exists.

### Most qualified referrals

Collapsible. “Ranked by referrals that reached email verification.” Rank, name (opens the user), `@username · code`, “N qualified”. Empty: “No qualified referrals yet.”

### List

Filters: **All**, **Qualified**, **Pending**. Search: “Search name, email, username, code…” plus **Search**. **Retry** on error. **Load more** (30 at a time).

Columns: **Referrer**, **Referee**, **Code**, **Status** (`qualified` or `pending`), **Source** (default “signup”), **Created**, **Qualified**. Missing people show **Deleted user**.

Empty: “No referrals match this filter.”

What members see: **Profile → Referral Link**, with copy, share, verified count, and pending count. A friend can enter the code at signup, or open a link with `?ref=` or `?referral=` (kept 14 days). A code is 4–32 letters or numbers. Email verification is what moves a row from pending to qualified and can unlock the Inviter badge.

---

## 18. Reporting & Analytics

Sidebar: **Reporting & Analytics**. Page title: **Reports & Analytics**. “Review reports, platform health, and traffic.”

The sidebar badge is the pending count on the Reports view.

Views: **Reports**, **Analytics**, **Traffic**.

### Reports

Search: “Search reports…” plus **Search**.

Status chips: **Pending**, **Actioned**, **Dismissed**, **All**, with counts.

A card shows the reason, target type, time, a snapshot of the title or text, “by {author} · {community} · reported by {reporter}”, and **Removed** if the target is already gone.

**Review**. While pending: **Dismiss**, **Delete** (disabled if the content is already gone).

**Report review** shows status (**Pending**, **Reviewed**, **Actioned**, **Dismissed**), reason, and target type.

- Conversation reports: **Conversation messages**, or “No messages found in this conversation.”
- Other reports: the snapshot, or “No text snapshot.”
- **Author** or **Reported user**, and **View user**
- “Original content is no longer on the platform.” when it is gone
- **Reporter note**
- “Action taken: …” after a decision
- While pending: **Admin note (optional)**, placeholder “Internal note about this decision…”, maximum 500 characters

Pending actions, each with a confirm:

| Button | Confirm |
| --- | --- |
| **Dismiss** | “Dismiss this report as not a violation?” |
| **Remove** (listings) | “Remove this listing from marketplace?” |
| **Delete** (other content) | “Delete the reported content?” |
| **Warn seller** (listings only) | “Send a policy warning to the seller?” |
| **Ban** | “Ban the content author?” |
| **Delete & ban** | “Delete the content and ban the author?” |

The **Delete** button on the list itself deletes the content. It does not use the listing-specific remove, even for listings. Inside Review, listings use **Remove**.

Members report from a post, comment, listing, or conversation. If you have not set a custom reason list, they see: Spam, Harassment / bullying, Sexual / explicit content, Hate speech, Violence / threats, Misinformation, Other. Extra details are limited to 1000 characters.

### Analytics

Stat cards: **Pending reports**, **Reports this week**, **Actioned**, **Dismissed**, **Total posts**, **Total comments**, **Users**, **Banned users**.

Then: **Communities**, **Live events**, **Watch groups**, **Open queue**.

**Reports by reason**. Empty: “No reports yet.”

**Last 7 days**. Empty: “No reports this week.”

### Traffic

Ranges: **7 days**, **30 days**, **90 days**. Platforms: **All platforms**, **Web**, **Android**, **iOS**.

Path field: “Path prefix e.g. /communities”, then **Apply**.

Stats: **Pageviews**, **Sessions**, **DAU**, **WAU**, **Signups**, **Bounce %**.

Sections:

- **By day** — “No pageviews in this range yet.”
- **By platform**
- **Top pages** — “No pages yet.”
- **Top users** — “Logged-in activity only”. “No logged-in page activity in this range yet.”

Opening a user shows **User activity**: an admin link, pageviews, pages, and visits. Empty lines: “No pages.” / “No visits.”

If nothing has been collected: “No traffic data yet. Browse the main site to start collecting pageviews.”

---

## 19. Warnings Management

Sidebar: **Warnings Management**. Page title: **Warnings**. Subtitle: “Limit {N} · Auto-ban on/off · configure in System Settings”.

Search: “Search by user or message…” (press Enter). There is no status filter and no CSV.

A card shows the person’s name and `@username`, “By {admin} · {source} · {time} · N total”, and a badge **Led to ban** or **Warning**. The full message is on the card.

**Warn again** if the person is not banned.

Empty: “No warnings yet.”

Sources you will see include `admin_panel` (from User Management) and `moderation` (from Content Management). This screen does not revoke a warning.

---

## 20. Support Tools

Sidebar: **Support Tools**. Page title: **Support**. “Create the requested channel and subchannel, then approve. Reject if it should not be added.”

This queue is channel and subchannel requests from **Manage communities → Help** in the member app. It is not the public User Support form. That form is the next menu.

The sidebar badge counts open items.

Filters: **All**, **Pending**, **Approved**, **Rejected**, with counts. Search: “Search by user or request text…”.

A card shows status, requester, time, email, and the request. Approved rows show “Created: {channel} / {subchannel}”. Rejected rows show **Rejection reason**.

Pending actions: **Approve**, **Reject**. Approved and rejected rows have no further actions.

Empty: “No support requests yet.” / “No requests match this filter.”

### Create & approve

“Channel and subchannel must be created before this request can be approved.” The request text is shown.

Tabs: **New channel**, **Existing channel** (disabled when there are no channels).

- **Channel name** (“e.g. Sports”, maximum 80) or **Parent channel** (“Select a channel”)
- **Subchannel name** (“e.g. Cricket”, maximum 80, required)

**Cancel**, **Create & approve**.

On the member side the ticket then shows as **Created**, with the channel and subchannel names. In the member app, “resolved” is displayed as **Created**.

### Reject request

“Add an optional explanation for the requester.”

**Rejection reason (optional)** — placeholder “For example, this sub-channel already exists.” Maximum 1000 characters.

**Cancel**, then reject. The member sees **Rejected** and the reason. In the member app, “closed” is displayed as **Rejected**, and “open” or “in review” is displayed as **Pending**.

---

## 21. User Support Management

Sidebar: **User Support Management**. Same page title. “Create categories for the public User Support page, then review submitted requests.”

These are submissions from `/user-support` on the public site. The sidebar badge counts items that still need attention.

Tabs: **Categories** (count), **Requests** (count).

### Categories

**New category** / **Edit category**. **Name**, placeholder “Account, Billing, Technical…”, maximum 80 characters. **Create category** / **Save changes**. The X on an edit is “Cancel edit”.

Each row is **Visible on User Support** or **Hidden from User Support**. **Edit**, **Hide** / **Show**.

Empty: “No categories yet. Create one to show it on User Support.”

If every category is hidden or none exist, the public form says: “Support categories will appear here once an admin adds them.”

### Requests

Filters: **All**, **Pending**, **In progress**, **Resolved**, with counts.

Search: “Search by email, phone, category, or request…”.

A card shows status, category, time, email, phone, and the message.

If it is not resolved:

- **Mark in progress** — only from pending
- **Resolve**

Resolved rows cannot be reopened.

Empty: “No user support requests yet.” / “No requests match this filter.”

The public form fields are **Category**, **Email**, **Phone**, and **Your request**. The person does not get an in-app reply thread. Resolving it records the outcome here.

The Contact Us form on the public site is separate and does not store a request. Phone, email, and address shown there come from System Settings.

---

## 22. Feedback

Sidebar: **Feedback**. Page title: **Feedback**. “Manage feedback categories and review ratings users send from their profile.”

The sidebar badge is the new count. The Inbox tab opens on **New**, not All.

Stats: **Avg rating**, **New**, **This week**, **Total**.

Tabs: **Inbox**, **Categories**.

### Categories

Same pattern as User Support. **Name** placeholder: “Bug, Idea, UX…”. A row is **Visible to users** or **Hidden from users**. **Edit**, **Hide** / **Show**.

Empty: “No categories yet. Create one so users can send feedback.”

If nothing is visible, **Profile → Feedback** says: “Feedback isn’t available yet. Please check back later.”

### Inbox

Filters: **All**, **New**, **Reviewed**, **Archived**, with counts.

Search: “Search message, category, path…” (submit).

A card shows the star rating out of 5, category, status, the message or “No written message.”, a user link or **Unknown user**, the path, and the time.

**Open**. Then:

- **Reviewed** if it is not already reviewed
- **Archive** if it is not archived
- **Reopen** if it is not new

Empty: “No feedback in this filter yet.”

### Feedback detail

Stars, category, message, `@username`, path, platform.

**Admin note**, maximum 2000 characters. **Save note**. **Mark reviewed** saves the note and sets the status to reviewed.

What the member sends, from **Profile → Feedback** (**How’s Fointer?**):

- **Rating** — required, 1 to 5
- **Category** — required, from the visible categories
- **Message (optional)** — maximum 1000 characters

There is no popup. They only send it when they open that tab.

---

## 23. Banner Management

Sidebar: **Banner Management**. Page title: **Banner Management**.

> The Feed shows up to 3 active banners in one row. Leave start/end empty to keep a banner on the Feed. If you set an end date, it stays visible through that full day.

**Refresh**.

Form: **Create banner** / **Edit banner**. **Cancel edit**.

| Field | Rules |
| --- | --- |
| **Title** | Maximum 120. “Headline shown on the Feed” |
| **Subtitle** | Maximum 240. “Optional supporting line” |
| **CTA label** | Maximum 40. Optional. |
| **CTA URL** | “/communities or https://…” |
| **Image** | “No image”, **Upload image** / “Uploading…” |
| **Display order** | The saved list shows “Order N · {status}”. |
| **Active** | Checkbox |
| **Starts** / **Ends** | Optional. “An end date keeps the banner on Feed through that full day. Leave both empty to show it whenever it is Active.” |

**Create banner** / **Save changes**.

Each saved banner shows a thumbnail, the title or “Untitled banner”, and “Order N · {status} · time”.

Status:

| Status | Meaning |
| --- | --- |
| **On Feed** | Active and inside the date window |
| **Scheduled** | Active, start date is still in the future |
| **Ended** | The end date has passed |
| **Off** | Active is unchecked |

**Edit**, or the trash icon to delete. **Delete banner?** “This banner will no longer appear on the Feed.”

Empty: “No banners yet. Create one to show it on the Feed.”

Banners are separate from AdSense and custom ad campaigns, and separate from sponsored listings.

---

## 24. Broadcast Management

Sidebar: **Broadcast Management**. Page title: **Broadcast Management**.

> Send one message to every active user. It lands in their notification inbox under Admin Broadcast, and as a push notification on devices that allowed alerts.

**Refresh**.

**New broadcast**:

| Field | Rules |
| --- | --- |
| **Title** | Maximum 120. “Short headline” |
| **Message** | Maximum 500. “What should every user see?” |

“Suspended and banned accounts are skipped.”

**Send to all users**. Both fields are required: “Write a title and a message.”

**Recent broadcasts** shows the title, status **Sent**, **Failed**, or **Sending**, the body, “N users · author · time”, and the error in red if it failed.

Empty: “No broadcasts yet.”

A sent broadcast cannot be edited, cancelled, or deleted. Members read it under **Notifications → Admin Broadcast**. The body expands in place. Push is delivered only where the person allowed notifications. If they blocked the site, the in-app notification still exists.

---

## 25. Admin Management

Sidebar: **Admin Management**. Super admins only. Page title: `Admin Management ({count})`. “{N} super · {M} limited · new admins are created only here”.

Filters: **All**, **Super**, **Limited**, with counts. Search: “Search by name, username, or email…”.

A card shows the name, **Super** or **Limited**, **You** if it is your account, and `@username · email`.

- Super: **All tabs**
- Limited: up to 4 tab chips, or **No tabs**, then “+N” for the rest

Actions:

- On a super admin: **Demote**. Disabled on the last super admin (“Cannot demote the last super admin”).
- On a limited admin: **Edit tabs**, **Make super**.

**Create admin** is in the header. Empty state: **Create your first limited admin**. “No admins match this filter.” / “No admins yet.”

### Create admin

| Field | Rules |
| --- | --- |
| **Name** | Required |
| **Email** | Required |
| **Password** | Required. 8–128 characters, with uppercase, lowercase, and a number. The field says “At least 8 characters”. |
| **Username (optional)** | “Auto-generated if empty” |
| **Tab access** | Required. **Select all** / **Clear all**. “N selected”. “At least one tab is required. Admin Management stays super-admin only.” |

**Cancel**, **Create admin**.

### Edit tab access

Tabs only. **Save tabs**.

### Demote to limited admin

“Choose which tabs this admin may use after demotion.”

If you demote yourself: “You are demoting your own account. After this you will lose Admin Management and only keep the tabs you select below.”

**Demote**.

### Make super admin

**Make super admin?** Confirm **Make super**. “{name} will get full panel access, including Admin Management.”

### Tabs you can assign

User Management, Community Management, Channels Management, Live Events Management, Watch Groups Management, Content Moderation, Marketplace, Free Listings, Stores, Sponsorships Management, Subscriptions & Ads, Referrals, Reporting & Analytics, Warnings, Support Tools, User Support Management, Feedback, Banner Management, Broadcast Management, System Settings, Profile.

Admin Management is not in that list.

---

## 26. System Settings

Sidebar: **System Settings**. Page title: **Global System Settings**. “Configure the public contact details, edit window, and other platform controls.”

One **Save Changes** for the whole page. Toast: “Settings saved.”

### Public contact

| Field | Where members see it |
| --- | --- |
| **Main site email** | “e.g. userservices@fointer.net”. Contact Us, About, footer, and policy pages. Leave blank until you have the live address. |
| **Main site phone** | “e.g. +1 (555) 010-1234”. Public support number. Leave blank if you do not have one yet. |
| **Main site location** | “e.g. 123 Unity Street…”. Footer and Contact Us. Leave blank until an address is confirmed. |

### Edit window

**Self-Deletion Limit (Minutes)** — 1 to 10080 (7 days).

> Authors can edit their own posts, comments, listings, and direct messages only within this window. Deleting their own content stays allowed anytime. After the window expires, edits are locked for the author.

The member app says **Time's up** and, if the server does not send a number, assumes 60 minutes. Listing status (Active, Sold, Draft) can still be changed after the window. Admins editing a listing in this panel are not held to the author’s window.

### Watch groups

**Watch Group Max Capacity** — 2 to 200.

“Highest number of members a user can set when creating a watch group (2–200).” The create form defaults to 50 unless you set a lower ceiling. Members cannot go below 2.

### Upload size field

**Max Upload Size (MB)** is visible and can be typed, but **Save Changes does not store it**. Changing this box has no effect. Other limits in the app are fixed in the product: post media 8 files and videos at most 2 minutes, community images under 5 MB, listing photos 8 images, chat attachments 4 files, watermark logo under 500 KB.

### Warnings

**Max warnings before ban** — 1 to 20. “How many platform warnings a user can receive before auto-ban (1–20).”

**Auto-ban when the warning limit is reached**.

See [Warning policy](#5-warning-policy-used-in-several-menus).

### Downloaded media watermark

> Applied only to the file someone downloads. The original photo or video stored on Fointer stays unchanged. Web, iOS, and Android downloads that use the Fointer download API receive this mark.

| Control | Rules |
| --- | --- |
| **Add the Fointer logo to downloaded images and videos** | On or off |
| **Opacity (40–80)** | |
| **Size (% of width)** | 12–40 |
| **Edge margin (%)** | 2–12 |
| **Position** | Bottom right, Bottom left, Top right, Top left, Center |
| Logo | Preview, or “Using the built-in fointer.net logo.” **Replace logo** (png, webp, or jpeg, under 500 KB). **Use built-in logo**. |
| **Exception: skip the watermark when the downloader owns that file** | Owners can download their own file unmarked |

### Banned keywords

**Banned Keywords List**. “e.g. scam, spam link, free tokens”.

“Comma-separated words that cannot appear in posts, comments, communities, or chat. Save this list to apply it.”

---

## 27. Profile

Sidebar: **Profile**. Any signed-in admin can open it. The header avatar opens it too.

Header: photo upload, name or **Admin**, `@username · email`, role.

Tabs: **Profile**, **Security**.

### Profile tab

| Field | Notes |
| --- | --- |
| **Display name** | |
| **Username** | |
| **Email** | Disabled |
| **Appearance** / **Theme** | “Switch between dark and light mode.” |
| **Phone number** | “+1 (555) 123-4567” |
| **Gender** | Required. Select gender, Male, Female, Other. |
| **Age range** | Required. Same bands as ad targeting: 13–17 years through 65+ years. |
| **Country** | Select country / “Loading countries…” |
| **Full address** | “House / flat, street, landmark”, maximum 300 |
| Postal / ZIP | “Postal or ZIP code” |
| **State** | “State / province”, or a list |
| **City** | “City”, or “Select a state first” |
| **Bio** | Maximum 500. “Tell others about yourself…” |
| **Interests** | Chips you can remove. “Add interest and press Enter”. **Add**. |

**Save profile**.

### Security tab

**Change password**.

If the account uses only Google or Facebook: “This account uses social login. Password changes are not available.”

Otherwise: **Current password**, **New password (uppercase, lowercase, number)** (at least 8), **Confirm new password**. Show and hide. **Update password**.

There is no delete-account action on the admin profile.

---

## 28. Admin notifications

Not a sidebar item. The bell opens `/notifications`. Any signed-in admin can open the page. Which items arrive depends on their tabs.

Title: **Notifications**. “{N} new”. “Reports, channel requests, and warnings for your admin tabs.”

Back returns to the first menu you are allowed to use. **Mark all as read**.

Filters: **All**, **Unread**, **Reports**, **Channel requests**, **User support**, **Warnings**.

There is no Feedback filter, even though feedback notifications exist. They still appear under **All** and **Unread**, and open Feedback when you select them.

Each item shows a type label, time, title, and body. Labels: **Content report**, **Channel request**, **User warning**, **User support**, **Feedback**.

**Mark as Read** / **Mark as Unread**, **Delete Notification**. Opening an item marks it read and goes to:

| Type | Opens |
| --- | --- |
| Content report | Reporting & Analytics |
| Channel request, and support-ticket alerts | Support Tools |
| User warning | Warnings |
| User support | User Support Management |
| Feedback | Feedback |
| Comment, reply, like, reshare, mention | The community post, if one is attached. Otherwise you stay on Notifications. |

Who receives them:

- Super admins receive every admin notification type.
- Limited admins receive only types mapped to a tab they hold:
  - Content report → Reporting & Analytics
  - Channel request → Support Tools
  - User warning → Warnings
  - User support → User Support Management
  - Feedback → Feedback
- Types that are not mapped, including a support-ticket alert that is separate from a channel request, go to super admins only.

---

## 29. Day-to-day map

| A member does this | You handle it here |
| --- | --- |
| Signs up, or needs to be banned or warned | User Management, then Warnings if you want the log |
| Creates a community | Community Management |
| Needs a new interest channel | Support Tools, then Channels |
| Posts or comments that break the rules | Content Management, or Reporting & Analytics if they were reported |
| Lists an item for sale | Marketplace Management |
| Gives an item away | Free Listings |
| Opens a store | Stores Management (suspend or restore only) |
| Pays to promote a listing | Sponsorships |
| Buys ad-free, or you want display ads | Subscriptions & Ads |
| Invites a friend | Referrals |
| Reports content | Reporting & Analytics → Reports |
| Asks for a channel | Support Tools |
| Fills in public User Support | User Support Management |
| Rates the app on their profile | Feedback |
| Should see a headline on the Feed | Banner Management |
| Should all get the same notice | Broadcast Management |
| Hits an edit lock, banned word, or watermark | System Settings |
| Needs a colleague to help | Admin Management (super admin) |

---

## 30. Things the panel does not do

- It does not create member accounts. Members sign up in the app. Admins are created only under Admin Management.
- It does not take payment for the item in a listing, and it does not pay community owners. Promotion fees and ad-free checkout are the payments. Commission is a ledger.
- It does not edit or delete a broadcast after it is sent.
- It does not undo a warning.
- It does not delete a channel from Channels Management.
- It does not create or edit store details. It suspends or restores the storefront.
- **Max Upload Size (MB)** on System Settings is not saved.
- The public Contact Us form does not create a ticket. Use User Support categories for real requests, and System Settings for the phone, email, and address shown on the site.
