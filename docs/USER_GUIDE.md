# Fointer User Guide

Fointer is a community platform built around focused interests. Members join communities, post and discuss, message each other, watch events together, and buy, sell, or give away items. The name comes from **FOcused INTERests**.

This guide covers the public website and the member app. Every screen, button, and rule below matches the product.

Administrator accounts cannot use the member app. If an admin tries to sign in here, the app tells them to use the admin portal. Admin work is documented inside that portal under **Admin Guide**.

---

## 1. Who can do what

| You are | What you can open |
| --- | --- |
| Guest (not signed in) | Home, About, Contact, policy pages, public User Support form, Explore feed, community pages (read only), store directory and storefronts, global search, public profiles. You can copy a share link. |
| Member (signed in) | Everything a guest can open, plus Feed, posting, likes, comments, reposts, saves, messages, calls, Marketplace, Items for Free, Communities actions, Live Events rooms, Watch Groups rooms, Activity, in-app Support, Notifications, Profile, and Ad-Free. |
| Admin | Admin portal only. Not this app. |

Choosing a member-only sidebar item while logged out sends you to Log in and remembers where you were going.

---

## 2. Public website

The public header shows the logo, search (on large screens and inside the mobile menu), **Explore**, **About**, a **Theme** toggle, and either **Log in** / **Sign up** or your name and avatar.

### Home (`/`)

The page title is “Fointer — Find Your Interests. Find Your Community.”

- Headline: **Find Your Interests. Find Your Community.**
- Guests see **Join Fointer**, **Explore Communities**, and “Already a Fointer? Log in.”
- Signed-in visitors see **Go to Feed** and **Explore Communities**.
- A communities preview shows public communities. The first one can be tagged **Popular**. If none exist yet: “Public communities will show up here as they are created.”
- **What are you into?** lists up to 8 interest channels. Each opens Explore filtered to that channel (`/explore?channel=…`). **View more** opens Communities. If none exist: “Channels will appear here as they are added.”
- Feature lines describe communities, people, events, creating communities, posts (ideas, photos, videos, questions, opinions), Watch Together, and the Marketplace.
- **Fointer Marketplace** offers **Browse Marketplace**, and **Join Fointer** if you are logged out. Copy on the page: goods from people in your communities, services tied to hobbies and skills, and that the marketplace stays secondary to the conversation.
- Closing section: **Find your place on Fointer.**

### About (`/about`)

Badge **About Fointer**. Heading: “Where Passions Fuel Our Platform, and Community Thrives.” Sections: Our Mission, Our Vision & Innovation, Designed to Connect, Leadership & Council, Join Us, and Contact Us.

The About page mentions polls in marketing copy. The app does not have a poll composer.

### Contact (`/contact-us`)

Fields:

- **Full Name**
- **Email Address**
- **Your Message** (placeholder “How can we help or collaborate?”)

Button: **Send Message**.

Phone, location, and email in the footer come from System Settings in the admin panel when an admin has saved them. The on-page contact form currently does not send the message. Use **User Support** (`/user-support`) or in-app **Support** for a request that is actually stored.

### Footer

- About Us, Contact Us, How To Use, User Guide, Code Of Conduct, Network Use Cases, Privacy Policy, Terms and Conditions, User Agreement, Content Policy, Cookie Notice, Support, Delete Account
- Social icons (Instagram, Facebook, LinkedIn, X, YouTube) stay “coming soon” until links are configured
- Phone, Location, Email when set
- “Fointer © {year}. All rights reserved.”

### Policy and info pages

These are reading pages. They do not have forms, except where noted.

| Page | Path | What it covers |
| --- | --- | --- |
| How To Use | `/how-to-use` | Short new-user steps: sign up, join communities, engage, connect, manage the account. **Need Help?** at the end. |
| Code of Conduct | `/code-of-conduct` | Moderator Code of Conduct: responsibilities, conduct, enforcement, moderator support. |
| Network Use Cases | `/network-use-cases` | Platform use cases. |
| Privacy Policy | `/privacy-policy` | What is collected, how it is used, sharing, choices, retention, children’s privacy. Links to account deletion. |
| Terms & Conditions | `/terms-and-conditions` | Acceptance, conduct, accounts, user content, IP, moderation, marketplace and sponsored listings, liability. |
| User Agreement | `/user-agreement` | Access, privacy, use, content, third parties, prohibited conduct, suspension, disclaimers, law. |
| Content Policy | `/content-policy` | Dignity, authentic participation, privacy, safe content, representation, labeling, legal compliance, platform integrity, enforcement. |
| Cookie Notice | `/cookie-policy` | Necessary, functional, analytics, advertising, and third-party cookies, plus how to manage them in the browser. There is no cookie-consent banner in the app. |
| User Support | `/user-support` | Public help form. See [Support](#28-support). |
| Delete Account | `/user-delete` | How deletion works. Signed-in users get a link into the delete flow. Guests are asked to log in. |

---

## 3. Create an account

Open **Sign up** (`/signup`).

The page shows two steps: **Account**, then **Verify**.

### Account step

| Field | Rules |
| --- | --- |
| **Username** | Required. 3–30 characters. Lowercase letters, numbers, underscores, and dots. No spaces. The app checks availability: “Checking username…”, “Username is available”, or “Choose a different username. It's already taken.” Suggestion chips appear under **Try:**. Your full name can suggest a username until you edit it. |
| **Full Name** | Required. |
| **Email Address** | Required. |
| **Password** | Required. At least 8 characters, with an uppercase letter, a lowercase letter, and a number. Show/hide is available. |
| **Confirm Password** | Must match. Otherwise: “Passwords do not match.” |
| **Referral code (optional)** | A friend’s invite code, up to 32 characters, letters and numbers, stored in uppercase. A valid code is 4–32 characters. Opening a friend’s link with `?ref=` or `?referral=` fills this in and keeps the code for 14 days. |

Button: **Create account**.

You can also use **Facebook** or **Continue with Google**. Those signups send a stored referral code too.

Messages you may see:

- “Please fill in all account fields.”
- “Username must be at least 3 characters.”
- “Password must be at least 8 characters.”
- “Password must include uppercase, lowercase, and a number.”
- “Account created. Enter the OTP sent to your email.”
- “Admin accounts must sign in through the admin portal.”

### Verify step

- **6-Digit OTP** — exactly 6 digits
- **Verify & Login**
- **Resend OTP** if the code did not arrive

After a successful email signup, a stored referral code is cleared.

---

## 4. Log in and reset your password

Open **Log in** (`/login`). Title: **Welcome Back**.

Fields: **Email Address**, **Password** (with **Forgot?**). Button: **Login**. Social: **Facebook**, **Continue with Google**.

If the email is not verified yet, the page switches to the OTP step: **6-Digit OTP**, **Verify & Login**, and **Resend OTP**.

After login you return to the page that sent you here, or to the member Feed.

### Forgot password

1. Choose **Forgot?**. Title: **Reset password**.
2. Enter **Email Address** and choose **Send reset code**.
3. If an account exists, you get a 6-digit code. The confirmation does not reveal whether the address is registered: “If an account exists for that email, we sent a 6-digit code.”
4. On **Choose a new password**, enter the **6-Digit Code**, **New Password**, and **Confirm Password**.
5. Choose **Update password**. You can **Resend code**.
6. Success: “Password updated. You can log in now.”

Accounts that only use Google or Facebook do not have a Fointer password. Password change is hidden for those accounts.

---

## 5. App layout

After you sign in, the member area uses a side menu and a top bar.

### Side menu (members only)

| Item | Opens |
| --- | --- |
| **Feed** | Your feed |
| **Marketplace** | Buy and sell |
| **Items for Free** | Giveaways |
| **Messages** | Inbox. A badge shows unread count, capped at **99+**. |
| **Communities** | Discover, joined, invites, requests |
| **Live Events** | Live commentary and calls |
| **Watch Groups** | Watch-together chat rooms |
| **My Activity History** | Your posts, comments, likes, reposts, and saves |
| **Support** | Channel and subchannel requests |
| **Profile** | Your account |
| **Logout** | Returns to the public home page |

Guests do not see this menu. They see a join prompt (“Join Fointer. Be part of something meaningful.”) with **Sign up** and **Log in**.

### Top bar

Members: logo (goes to Feed), search, theme, **Notifications** bell (unread capped at **99+**), your name, `@username`, and avatar.

- Desktop avatar opens Profile.
- Mobile avatar opens the drawer (name, role, navigation, **Theme**, **Logout**).

Guests in the app: logo (goes home), search, theme, **Log in**, **Sign up**.

You may also see:

- A scroll-to-top control
- **Allow push notifications?** — “Get alerts for messages, comments and likes.” Choices: **Not now**, **Allow**. If the browser already blocked them: “Notifications are blocked for this site…”
- **Complete your profile** if gender, age range, country, state, city, or postal code is missing. See the next section.

Unknown addresses inside the app go to Explore (guest) or Feed (member). Guests who open Feed are sent to Explore.

---

## 6. Complete your profile

If required identity fields are empty, a dialog asks you to add **gender, age range, country, state, city, and postal code**. Bio and interests are optional.

- **Remind me later** when dismissal is allowed
- **Complete your profile** or **Continue** otherwise

You can always finish this on **Profile**.

---

## 7. Feed

| Who | Path | Title |
| --- | --- | --- |
| Member | `/feed` | Feed — “Discover what's happening in your communities or explore public posts.” |
| Guest | `/explore` | Explore — “Discover public posts across Fointer communities.” |
| Anyone | `/post/:slug` | A single post |
| Member | `/feed?mine=1` | **My Posts** — “Posts you have created. Community is optional.” |
| Member | `?compose=1` | Opens the composer |

### Discover and For you

Two modes, except on My Posts:

- **Discover** — public posts across Fointer
- **For you** — posts from communities you joined. Guests who choose this are sent to log in.

Switching mode resets the sort to **New**.

### Sort

- **New**
- **Top**
- **Discussed**

The feed loads 15 posts at a time, then **Loading more posts**.

### Categories

Open **Filters**. **Categories** lists interest channels. An active chip shows the channel name and **Clear category filter**. Home-page channel links land here already filtered. If none exist: “No categories yet.”

### Side rail

- **What's happening** — trending tags as `#topic`, which open search. Empty: “Nothing trending yet.”
- **Categories**
- **Suggested Communities**. Empty: “No other communities yet.”

### Member buttons

**My Posts** and **Create Post**. **Back to feed** leaves My Posts.

### Empty states

- My Posts: “No posts yet. Create your first post.”
- A category with nothing: “No posts found in {category}.” plus **Clear category filter**
- For you, with no joined communities posting: “No posts yet from communities you have joined.” plus **Joined communities** and **Manage communities**
- Discover, guest: “No public posts to show yet…” plus **Browse communities** and **Sign up**
- Discover, member: “No public posts to show yet.”

### Ads on the feed

A banner slot and a slot after the third post can show third-party display ads. They are hidden while **Ad-free** is active. Sponsored marketplace listings are not these ads and stay visible.

---

## 8. Create and manage a post

Open **Create Post**. Title of the dialog: **Create post**.

| Field | Rules |
| --- | --- |
| **Community (optional)** | **No community**, or one of the communities you joined. When a community is already chosen, the dialog says “Posting to {name}”. |
| **Title (optional)** | **Post title**. Maximum 200 characters. |
| Body | Rich text. Placeholder: “Share something with the community…”. |
| **Images / Videos** | Up to 8 files, images or videos. You can use the camera, replace, or remove. “You can add up to 8 media files.” Extra files are skipped. “Videos can be at most 2 minutes long.” |

Formatting toolbar: **Bold**, **Italic**, **Underline**, **Strikethrough**, **Mention a person**, **Heading**, **Inline code**, **Quote**, **Bulleted list**, **Numbered list**, **Add link** (you paste a URL), **Clear formatting**, **Undo**, **Redo**.

Type `@` and at least 2 characters to mention someone. “Type 2 or more characters to find people.” Pasted text is inserted as plain text.

**Preview** shows the post as only you will see it until you publish: “Preview — only you can see this until you publish.” **Edit** returns to the form.

**Post** publishes. **Cancel** discards the dialog. A draft stays on the device until you cancel or publish.

You must include a title, text, or media. Otherwise: “Add a title, text, or media.”

There is no poll field.

### On a post

Guests are sent to log in for every action except copying a share link.

- **Like** (with a count)
- **Comment** (with a count)
- **Repost** / **Undo repost**
- **Save** / **Saved** (bookmark). Removing it is “Remove bookmark”.
- **Share**
- **More** on someone else’s post: **Report**

If the post belongs to a private community you have not joined: “Join {name} to like and comment.” You can **Request to join** or **Join community**, and **View community**. Toasts: “Join this community to like posts.” / “…to repost.” / “…to comment.”

A community badge shows the name, and **Public** when the community is public.

### Your own post

On the post itself:

- **Edit Post** — only inside the edit window (set by an admin; the screen assumes 60 minutes if the server does not send a number)
- **Archive Post** — hides it from everyone else. Banner: “This post is archived and only visible to you. Restore it to make it visible again.”
- **Restore Post**
- **Delete Post** — “Delete post? This cannot be undone. Comments and likes associated with this post will also be permanently removed.”

When the edit window has passed, **Time's up**: “You can no longer edit this post.” You can still delete your own content anytime. The same window applies to comments and to listing details. Listing status can still be changed after the window.

Missing post: “Post not found.” with **Back to posts** or **Back to my posts**.

---

## 9. Comments

Comments are hidden on archived posts.

Write a comment in “Write a comment...”. **Cancel** or **Post Comment**.

On each comment:

- Like
- **Reply**
- **Edit comment** (inside the edit window)
- **Delete comment** — “Delete comment?” Nested replies are removed too.
- **Report comment**

Replies: **View {n} replies**, **Hide replies**. Placeholder: “Reply to {name}”. Button: **Reply**.

If the edit window has passed: “You can no longer edit this comment.”

---

## 10. Save, share, and report

### Save

**Save** on a post, or the bookmark on a listing. Toasts: “Saved.” / “Removed from saved.” Saved items are listed under **My Activity History → Saved**. There is no separate Bookmarks page.

### Share

The **Share** sheet offers:

- **Copy link** / **Copied**
- **More apps**
- **Send in Fointer chat** — **Search chats**, then **Send**

Guests can copy the link. Sending in chat requires login: “Log in to share with people you chat with.” If you have no chats: “No chats yet. Message someone first, then you can share here.”

### Report

You can report a post, comment, listing, or conversation.

1. **Report {item}**. “Why are you reporting this?”
2. Pick a reason. If the server has not set its own list, the choices are: Spam, Harassment / bullying, Sexual / explicit content, Hate speech, Violence / threats, Misinformation, Other.
3. **Additional details (optional)**, up to 1000 characters. **Change reason** goes back. **Submit** sends it.
4. Done: “Report sent” / “Thanks for reporting” / “Our team will review this.”

---

## 11. Communities

Open **Communities** (`/communities`). Guests can open the page. Member-only tabs ask you to log in.

### Tabs

| Tab | What you do |
| --- | --- |
| **Discover** | Browse public and request-based communities. Search “Search communities...”. Filter by category. |
| **Joined** | Communities you belong to, with your role (member, owner, or moderator). |
| **Invites** | Invites waiting for you. |
| **Requests** | Join requests you sent. |

### Discover actions

- **Join** on a public community. Toast: “Joined community.”
- **Request** on a private-request community. While waiting, the button shows **Pending**. Toast: “Join request sent.”
- **View** when you can look but not join from the card (for example invite-only).

### Joined

- **Leave** — toast “Left community.”
- Owners see **Manage / transfer** instead of Leave.

Empty: “You haven’t joined any communities yet.”

### Invites and requests

Invite actions: **Accept** or decline. Status chips: **Pending**, **Accepted**, **Denied**, **Declined**. Empty invites: “No invites yet.” Empty requests: “You haven’t sent any join requests.”

### Community types

| Type | Meaning |
| --- | --- |
| **Public** | “Visible to all members. Open enrollment.” |
| **Private-Invite** | “Hidden from search. Owner invites members.” |
| **Private-Request** | “Discoverable. Members request access.” This is the default when you create one. |

Channels and subchannels are interest categories created by admins. You do not create chat rooms here. If you need a new channel, request it under Support (see [Support](#28-support)).

---

## 12. Inside a community

Path: `/communities/:id`. A post inside it: `/communities/:id/posts/:slug`.

You see the name, the description (or “Posts and discussion from this community.”), and **Communities** to go back.

### If you are not a member

You do not see posts: “Join this community to see its posts and discussions.”

| Situation | What you can do |
| --- | --- |
| Public | **Join community** |
| Private-request | Optional “Optional message to the moderators…”, then **Request to join**. While waiting: “Your join request is pending.” |
| Private-invite | “This community is invite-only.” If you already have an invite: “You have a pending invite to this community.” **Decline** or **Accept**. |

### If you are a member

- **Create post** — same composer, locked to this community (“Posting to {name}”)
- Search: “Search posts in this community…” then **Search**
- Sort: **New**, **Top**, **Discussed**
- **Load more**
- Empty: “No posts in this community yet.” **Create the first post**

A **Sponsored in {name}** block can show promoted marketplace listings. **View marketplace** opens the marketplace.

The side rail shows **Rules** (**Show less**), live events (“No live events.”), watch groups (“No watch groups.”), and **Community members** (“No members found.”).

Liking and commenting require membership.

---

## 13. Create and manage a community

Open **Manage communities** at `/communities/manage`. Copy: “Communities you own or moderate — members, requests, and settings.” **Back to communities**.

Filters: **All**, **Owned**, **Moderating**, each with a count. Search: “Search communities...”. Buttons: **Help**, **Create Community**.

Empty: “You do not own or moderate any communities yet.”

On each community you can edit or **Delete Community**.

### Create Community

“Select a channel and 1–5 subchannels, then fill in the rest.”

| Field | Rules |
| --- | --- |
| **Channel** | Required. “Select a channel”. “No channels available” if admins have not created any. |
| **Subchannels (n/5)** | Required. Between 1 and 5. “Select a channel first.” “You can select at most 5 subchannels.” |
| **Primary Cover Image** | Image, under 5 MB. “Click to upload cover”. |
| **Gallery Images** | Up to 5 images, each under 5 MB. **Add**. |
| **Community Name** | Required. Example placeholder: “e.g. Sovereign Wealth Circle”. |
| **Description** | “Define the purpose of your community...” |
| **Rules** | “House rules and expectations...” |
| **Tags / Topics** | Type and add with comma or when the field loses focus. Placeholder: “finance, startups”. |
| **Community Type** | Public, Private-Invite, or Private-Request. |

**Cancel** or **Create Community**. Toast: “Community created.”

“Community name is required.” “Please select a channel.”

### One community you manage

Path: `/communities/manage/:id`.

| Section | Who sees it | What you do |
| --- | --- | --- |
| **Posts** | Owner and moderator | Sort **New** or **Top**. Create a post. |
| **About** | Owner and moderator | Description, rules, subchannels. **Read more** / **Show less** / **View more**. **Refresh**. |
| **Members** | Owner and moderator | Filters **All**, **Active**, **Banned**. Roles show as owner, moderator, or member, plus “· banned” when banned. |
| **Incoming** | Owner and moderator | Join requests, with a count. **Deny** or **Approve**. Toasts: “Join request approved.” / “Join request denied.” |
| **Invite** | Private communities, when you can invite | Search by username (at least 3 characters), pick the person, optional message, **Send invite**. |
| **Transfer community ownership** | Owner | Also opens with `?transfer=1`. |

Member actions:

- Owner: “Assign or remove moderators, remove members, or ban users.” Buttons: **Assign mod**, **Remove mod**, **Remove**, **Ban**, **Unban**. You cannot act on the owner.
- Moderator: “Remove or ban regular members. Moderator roles are owner-only.” Moderators can only act on regular members.

Invite details:

- “Search by username. Type at least 3 characters, then select a user to invite.”
- “Type at least 3 characters to look up a user.” “Looking up users.”
- The owner must pick a user tile: “Select the user tile below to send an invite.”
- Toast: “Invite sent successfully.”

### Edit Community

Same fields as create: channel, subchannels, cover, gallery, name, description, rules, tags, and type (Public / Private-Invite / Private-Request).

---

## 14. Messages

Open **Messages** (`/messages`). Login is required. “Private conversations with other Fointers.” **Refresh** reloads the inbox.

Each row shows the avatar, name, a preview (“Sent media” when there is no text), time, and unread count.

**Delete conversation** asks: “Delete your message history with {name}? This only removes it from your inbox.” Toast: “Conversation deleted.”

Deleted accounts show **Account deleted** / **Deleted User**. If the list fails: “Failed to load messages.”

### A conversation

Path: `/messages/:id`.

- Back, name, `@username` (or “Account deleted”)
- **Audio call** and **Video call**
- **Delete conversation** and **Report conversation**
- On a small screen the overflow menu has **Delete chat** and **Report**

If the chat started from a listing, a card links back to that item.

If you blocked them: “You blocked this user. Unblock them from their profile or Profile → Blocked to message again.” If messaging is blocked the other way: “Messaging is unavailable with this user.” The composer is hidden in both cases.

Empty thread: “No messages yet. Say hello!”

On your own messages (not call records, and not already deleted):

- **Reply** — bar says “Replying to {name}.”
- **Edit message** — only inside the edit window
- **Delete message** — “Delete this message for everyone in this chat?”

Call records cannot be edited or deleted as messages. A removed original shows “Original message deleted.”

Composer:

- **Add photo or video** — up to 4 image or video files
- “Write a message...” or “Write a reply...”
- Enter sends. Shift+Enter adds a new line.
- **Send message**

Posts, listings, and stores shared into the chat appear as cards.

There is no Block button inside the thread. Block is on the person’s public profile. Unblock is on **Profile → Blocked**.

---

## 15. Direct calls

An incoming call offers **Decline** and **Accept**.

In the call:

- **Mute** / **Unmute**
- **Turn on camera** / **Turn off camera**
- **End call**
- Minimize / Expand
- “Click to enlarge; drag to move.”

Direct calls do not include screen sharing.

---

## 16. Marketplace

Open **Marketplace** (`/marketplace`). Login is required. “Buy and sell with your community.”

Buttons: **My listings**, **Sell**.

Search: “Search listings...”.

Sort:

- **Newest first**
- **Oldest first**
- **Price: low to high**
- **Price: high to low**

Categories: Electronics, Vehicles, Furniture, Clothing, Sports & Outdoors, Books & Media, Toys & Games, Home & Garden, Health & Beauty, Services, Other. Clear the category to see **All**.

Sections on the page: **Featured listings** (top sponsored), **Sponsored**, then the rest. A card can show **Sponsored**, **Sold**, the price, and **Save listing** / **Remove bookmark**.

Empty: “No listings found.” **Be the first to list something**.

The side rail can show the **Seller**, **Categories**, and **Safety**:

> Fointer processes only optional listing-promotion fees, not item-sale payments, escrow, or shipping. Arrange item payment and delivery directly.

A display ad can appear here unless you are ad-free.

### Create or edit a listing

Dialog title: **Create listing** or **Edit listing**.

| Field | Rules |
| --- | --- |
| **Title** | Required. Maximum 200. “What are you selling?” |
| **Description** | “Describe your item, pickup options, etc.” |
| **Price** | Required. Minimum 0, steps of 0.01. “Enter a valid price.” |
| **Currency** | 3 characters, default USD, saved in uppercase. |
| **Category** | One of the categories above. Default Other. |
| **Condition** | **New**, **Like New**, **Good**, **Fair**, **Poor**. Default Good. |
| **Store** | **Personal listing**, or one of your stores, if you have any. |
| **Store section** | **None**, or a section you created on the store. |
| **Location** | Country, State, City. Same picker as Promote, so sponsored targeting stays in sync. |
| **Photos** | Images only. Maximum 8. |
| **Status** (edit only) | **Active**, **Sold**, or **Draft**. **Hidden** and **Removed** can appear as labels, but you cannot set those yourself. An admin can. |

After the edit window: “Edit window expired — listing details are locked. You can still change the status.”

The form states that Fointer may charge an optional promotion fee and does not process item payments, escrow, seller payouts, or shipping.

**Cancel** or **Save listing**.

### My listings

Path: `/marketplace/my-listings`. Filter **All** plus status chips.

Actions: **Promote** or **Extend**, mark sold, edit, delete.

Delete asks “Delete listing?” / “This listing will be removed from the marketplace.”

**Promotion history** and **Promotion details** show: Listing, Package, Fee, Status, Community (or “Platform-wide (no owner cut)”), Location, Starts, Active until, Created, Reference, Placement.

Payment actions you may see: **Complete payment**, **Continue promote checkout**, **Cannot complete**.

**Community promotion earnings** (owners) lists commission **By community**, with **Earnings details**: Community, Gross boost fee, Commission rate, Your commission, Status, Listing, Package, Boost window, Recorded.

### Listing page

Path: `/marketplace/:id`. **Back to marketplace**.

You see the gallery (previous, next, full screen), price, title, location, category (selecting it filters browse), condition, “Listed {time}”, and a store link when the item belongs to a store.

If it is not yours and it is **Active**: **Save** / **Saved**, **Share**, **Contact seller**, **Report**.

If it is yours: **Edit**, **Mark as sold** (“Listing marked as sold.”), **Delete**.

**Contact seller**: “Send a message to {name}. They will get it in Messages with a link to this listing.” Placeholder: “Hi, is this still available?” You must write something. Toast: “Message sent to seller.”

If the edit window has passed: “You can no longer edit this listing.”

---

## 17. Promote a listing

Open **Promote** on your listing, or go to `/marketplace/promote/:id`. Extending an existing boost is titled **Extend promotion**.

> Choose a package, set the promotion location, optionally attribute a community, then pay the boost fee. Item sales stay between you and the buyer.

Status lines you may see:

- **Live now**
- **Queued next**
- A checkout already pending: finish it, or wait up to 2 hours before starting another

Steps:

1. **Promotion location** — country, state, and city are required. “Choose country, state, and city for this promotion.”
2. **Choose a package** — name, price, “{n} days”, and where it shows (**top**, **Sponsored section**, **badge**). A package can be “available everywhere” or a “regional package”. If it does not match the location: “Not available for the location above…”. If no packages exist: “No promotion packages yet. Ask an admin…”.
3. **Community** — required or optional depending on the package. **No community — platform boost only (no owner commission)** skips the owner cut. “Choose a community for this promotion package.”

Checkout leaves Fointer for the payment page. When you return, `/marketplace/promote/success` shows “Confirming your promotion payment…”, then **Starts** and **Active until**.

---

## 18. Items for Free

Open **Items for Free** (`/free-listings`). Login is required. The screen title is **Free Listings**. “Give away items in your community.” “Find items offered for free or share something you no longer need.”

It uses the same browse layout as Marketplace, with these differences:

- Buttons: **My free listings**, **Give away**
- Price is always 0 and shown as **Free**
- No store fields and no sponsorship sections
- Create dialog: **Create free listing**. Placeholder: “What are you giving away?” Copy: “Post items you are offering for free. Buyers and sellers arrange pickup directly.”

**My free listings** is `/free-listings/mine`. Empty: “You have not posted any free listings yet.”

A single item is `/free-listings/:id`. **Back to free listings**. You still get contact, save, share, report, edit, mark sold, and delete. The price reads **Free**.

---

## 19. Stores

### Directory

`/stores` is open to guests. Search: “Search stores by name”. Heading area: **Discover** / “Browse stores.” Empty: “No stores found.”

### Storefront

`/store/:slug` is open to guests. You see the name, **About this store**, product sections, and “No products here yet.” when a section is empty. A contact field uses the placeholder “Ask about a product.”

### Your stores

`/stores/manage` requires login. Title: **Your storefronts**. A suspended store shows **Suspended**. **Create store** opens the form.

| Field | Rules |
| --- | --- |
| **Store name** | Required. Maximum 80. Example: “Ada's Fashion”. A preview shows `fointer.net/store/{slug}`. |
| **Description** | Maximum 2000. “What do you sell?” |
| **Category** | Required. Same list as listings. |
| Country, State, City | Location |
| **Phone** | Maximum 32 characters |
| **Email** | Maximum 254 characters |
| **Logo** and **Cover** | Images |

**Cancel** or create. Toast: “Store created.”

### One store

`/stores/manage/:id`. If it is missing: “Store not found.”

**Store details**: Name, Link, Description, Category, Phone, Email.

**Product sections** — add with a placeholder such as “Dresses, shoes...”.

**Products** are the listings tied to this store.

**Delete store** removes the storefront.

Stores are free. An admin can suspend a store so shoppers no longer see it. You cannot unsuspend it yourself.

---

## 20. Live events

The list is `/live-events`. The room requires login.

Search: “Search live events…”. Filters: **All**, **Public**, **Community**. You can refresh the list.

A card shows the title, “Host {name}”, and **Join event**. The host can end or delete the event from the card.

### Start a live event

**Start** opens **Start Live Commentary**.

| Field | Rules |
| --- | --- |
| **Event title** | Required. Maximum 160. Example: “e.g. Championship Final Live Thread”. |
| **Category** | **Sports**, **Entertainment**, **News**, or **Custom**. A custom name is maximum 60 characters (“Custom category name”). |
| **Call** | **Video call** — “Camera and microphone in the room”. **Audio call** — “Voice only, camera stays off”. **Commentary only** — “Chat, with optional call join”. |
| **Access** | **Public** — “Anyone signed in can join”. **Community-Restricted** — “Only community members”. |
| **Host community** | Required. Listed as “{name} ({role})” from communities you can host. |

**Start** / “Starting…”.

### In the room

`/live-events/:id`. **Back to Live Events**.

Badges: **Live** or **Ended**, plus category, “{n} watching”, and connection state.

Host actions:

- **End** — “End this live commentary for everyone?”
- **Delete**

Chat placeholder: “Write a live commentary message…” or “This event has ended.” Maximum 1000 characters. The host can **Remove message**.

Call panel:

- “Start or join the call from this event.”
- “{n} people are already in the call.”
- “Up to 6 people can talk at once.”
- Video rooms: “Camera and microphone are part of this room.”
- **Join video** or **Join audio**
- In the call: **Mute** / **Unmute**, camera on/off (hidden for audio-only), **Leave call**

There is no screen share.

---

## 21. Watch groups

Open **Watch Groups** (`/watch-groups`). Title: **Watch Groups**.

Search: “Search watch groups…”. Filters: **All**, **Public**, **Private**, **Joined**, **Invites**.

**Create** opens **Create Watch Group**.

| Field | Rules |
| --- | --- |
| **Group name** | Required. Maximum 100. Example: “e.g. Friday Night Match Chat”. |
| **Type** | **Public** — “Anyone can discover and join”. **Private** — “Invite-only — members must accept before joining chat”. |
| **Max participants** | Default 50. Minimum 2. Maximum is 50 unless an admin raised the platform ceiling (the ceiling itself is 2–200 in System Settings). Help text: “Default {n} · maximum {n}”. |

**Create**. Toast: “Watch group created.”

On a card: **Joined**, or **Join & chat** when you are allowed in. Invites can be accepted or declined.

### In the room

`/watch-groups/:id` requires login.

- **Leave** — “Leave this watch group?”
- Owner: **Transfer** — “Transfer watch group ownership”. “Choose a participant of {name} to become the new owner. You will stay as a member.”
- **Watch Group Chat**. Placeholder: “Write a message…”. You can send. The owner can **Remove message**.
- Invite: “Search name or username…”. “Pick a profile below, or press Enter if only one match.” **Invite**. “Invite pending.” “Invite sent. They’ll need to accept before joining.”
- Someone with a pending invite sees: “Accept the invite from Watch Groups → Invites to join.”
- The owner can **Cancel invite** or **Remove participant**.

Watch groups are chat only. There is no voice or video in the room.

---

## 22. Search

The header placeholder is “Search posts, communities, people, or topics...”. A short preview drops down. Full results are at `/search?q=`.

Page title: **Search**. Tabs: **All**, **Posts**, **Communities**, **Profiles**. The page groups results under **Posts**, **Communities**, and **Profiles**.

Empty: “No results for “{query}”.” If the request fails: “Search failed.”

Trending tags and `@` mentions use this search. Mention search looks at profiles only.

Marketplace, free listings, stores, the community list, posts inside one community, live events, and watch groups each have their own search box. Those do not use this page.

---

## 23. Notifications

The bell opens `/notifications`. Login is required.

Filters:

- **All Activity**
- **Unread**
- **Mentions**
- **System & Access**
- **Admin Broadcast**

**Mark all as read** clears the unread state. On one item: **Read more** / **Read less**, **Mark as Read** / **Mark as Unread**, **Delete Notification**. Empty: “No notifications found.”

Follow notifications can open the person’s profile. Other notifications open the related post, community, incoming requests, members, invites, messages, listing, watch group, live event, support, or profile.

| Type you may see | Meaning |
| --- | --- |
| like, comment, reply, mention, reshare, follow | Someone interacted with you or your content |
| Community post | A new post in a community |
| invite, invite accepted, invite declined | Community invites |
| join request, join request approved, join request denied | Join requests |
| moderator assigned, moderator revoked | Role changes |
| Ownership | Ownership of a community was transferred |
| member banned, member removed, member unbanned | Membership changes |
| Support | A channel request was updated |
| Account warning | An admin warned your account |
| Watch group invite | Someone invited you to a watch group |
| Referral | Someone you invited verified their email |
| listing inquiry, direct message, direct call, store listing, live event | Messages, calls, store activity, events |
| Admin broadcast | A message sent to all active members. The body expands in place. |

Content reports, channel-request admin alerts, and public user-support alerts are for the admin inbox. They do not appear here.

---

## 24. My Activity History

Open **My Activity History** (`/my-activity`). Title: **Activity**. “Your posts, comments, likes, reposts, and saved items in one place.”

| Tab | What you see |
| --- | --- |
| **My Posts** | Your posts, with **Edit**, **Delete**, **Archive**. Badge **Archived** when archived. |
| **Archived** | Posts only you can see. **Restore** puts them back. |
| **Comments** | Your comments. The post title links through, or it says “Deleted post”. **Delete** removes the comment. |
| **Liked** | Posts you liked |
| **Reposts** | Posts you reposted |
| **Saved** | Posts and listings you saved |

If the edit window has passed, the row says **Edit window expired** or shows the time left. The same **Time's up** dialog appears if you try to edit too late.

---

## 25. Profile

Open **Profile** (`/profile`). Login is required. Tabs can be opened with `?tab=`.

| Tab | What it is |
| --- | --- |
| **Profile** | Name, photo, location, bio, interests |
| **My Posts** | Count in the label. Each post links through. Community name, or **Public**. Untitled posts say **Untitled**. Empty: “No posts yet.” |
| **Followers** | People who follow you. **Follow**, **Follow Back**, or **Following**. |
| **Following** | People you follow. Same follow buttons. |
| **Blocked** | People you blocked |
| **Communities** | Type and your role. Empty: “No communities joined yet.” |
| **Security** | Follow privacy, password, delete account |
| **Ad-Free** | Subscription summary |
| **Referral Link** | Your invite link and stats |
| **Feedback** | Rate the product |

The header shows your photo (**View profile photo** or **Add profile photo**), **Change photo**, display name, `@username`, a short bio, and counts for posts, communities, followers, and following. **Refresh profile** reloads the page.

### Profile form

| Field | Rules |
| --- | --- |
| **Display name** | Required |
| **Username** | Required. Same 3–30 lowercase rule as signup. |
| **Email** | Shown, not editable |
| **Appearance** / **Theme** | “Switch between dark and light mode.” |
| **Phone number** | Example placeholder “+1 (555) 123-4567” |
| **Gender** | Required. **Male**, **Female**, **Other** |
| **Age range** | Required. **13–17 years**, **18–24 years**, **25–34 years**, **35–44 years**, **45–54 years**, **55–64 years**, **65+ years** |
| **Country** | Required |
| **Address** | “House / flat, street, landmark” |
| **Postal code** | “Postal or ZIP code”. Required to finish the profile. |
| **State** | “State / province”. Required. |
| **City** | “Select a state first” until a state is chosen. Required. |
| **Bio** | Maximum 500. “Tell others about yourself…” with a counter |
| **Interests** | Add and remove suggestions |

**Save profile** stores the form.

**Achievements** — “Join communities and post to unlock badges.” Each badge has a label and a description. The referral copy mentions an Inviter badge after friends verify their email.

### Security

**Follow privacy** — “Counts stay visible on your public profile. Hide only the individual people in each list.”

- **Hide followers list** — “Others can see your follower count, but not who follows you.”
- **Hide following list** — “Others can see your following count, but not who you follow.”

Toasts: “List hidden from others.” / “List visible to others.”

**Change password** is hidden for social login: “This account uses social login. Password changes are not available.”

Otherwise: **Current password**, **New password** (“New password (uppercase, lowercase, number)”, at least 8 characters), **Confirm new password**. **Update password**.

**Danger zone** — “Permanently delete your account, posts, listings, and personal data. Messages you sent may stay visible to others as Deleted User.” **Full instructions** opens `/user-delete`. **Delete account** opens `/delete-me`.

### Ad-Free tab

**Ad-Free Subscription**. “Remove designated third-party display ads. Sponsored Marketplace Listings and organic content stay visible.” **Manage subscription** opens `/subscription`.

### Referral Link

“Copy or share your personal link and track people who join.”

Card: **Your referral link**. “Share your link. Friends who verify email count toward your Inviter badge.”

You see a joined count, “Your code · {code}”, the link, **Copy** / **Copied** (“Invite link copied.”), and **Share**. The system share title is “Join me on Fointer” and the text is “Sign up on Fointer with my invite link:”.

Stats: “{n} verified · {n} pending verification.” Recent people link to their profiles. **Retry** if the stats fail to load.

### Feedback

“Tell us how Fointer is working for you. We read every submission.”

If an admin has not published any categories: “Feedback isn’t available yet. Please check back later.”

Form title: **How’s Fointer?** “Rate your experience and optionally tell us more. No popups — only when you choose to send.”

| Field | Rules |
| --- | --- |
| **Rating** | Required. 1 to 5 stars, shown as “n/5”. “Please choose a star rating.” |
| **Category** | Required. “Select a category”. Names come from the admin panel. “Please choose a category.” |
| **Message (optional)** | Maximum 1000. “What worked well? What should improve?” |

**Send feedback**. Toast: “Thanks for your feedback.”

---

## 26. Someone else’s profile

Path: `/users/:username`.

Tabs: **About**, **Posts**, **Reposts**, **Communities**, **Stores**, **Followers**, **Following**.

Actions:

- **Message** — login required. Starts or opens a conversation. If you blocked them: “Unblock this user to send a message.” If they blocked you, or the profile is restricted: “You can’t message this user.”
- **Follow** / **Follow Back** / **Following**. Guests who tap Follow are sent to log in.
- **Block @{handle}** — “Block @{handle}? They won’t be able to message you, and you won’t see each other’s profiles until you unblock.”
- If you already blocked them: **Unblock**, and “Unblock to see this profile again.”

**About** shows the bio, **Interests**, and achievements. If they hid a list, you still may see the count, but not the people. A restricted profile hides the normal content.

### Blocked list

**Profile → Blocked**. “Blocked users.” “People you blocked can’t message you or show up in your feed until you unblock them.” **Unblock** is on each row.

---

## 27. Ad-free subscription

Open `/subscription`, or **Profile → Ad-Free → Manage subscription**.

Title: **Ad-Free Subscription**.

> Hide designated third-party display ads across Fointer. Organic posts, messages, and Sponsored Marketplace Listings are never removed by this plan.

**Current status** shows **Ad-free active** or **Ads enabled**, plus the subscription status (or “none”).

You may also see **Period ends** and **Cancel at period end**.

**Cancel renewal** asks: “Cancel auto-renewal? You keep ad-free access until the current paid period ends.” Toast: “Cancellation recorded. Access continues until period end.”

The plan card shows the name, description, and “{currency} {price} / {days} days”.

- **Go ad-free** if you are not subscribed
- **Renew / extend** if you already are

Checkout opens the payment page. If nothing is for sale: “No active plans are available.” If the payment link is missing: “Checkout did not return a payment link.”

After payment you land on `/subscription/success`.

Display ads (Google AdSense or an image/video campaign) can appear on the feed, a community feed, and marketplace browse. They are skipped while ad-free is active. Sponsored listings stay.

---

## 28. Support

There are two different help flows.

### In the app — channel requests

**Support** in the side menu (`/support`) is for asking an admin to add a channel or subchannel. It is not a general help desk.

Filters: **All**, **Pending**, **Created**, **Rejected**.

How statuses are shown:

| Stored state | You see |
| --- | --- |
| Open or in review | **Pending** |
| Resolved | **Created** |
| Closed | **Rejected** |

Each ticket shows the description, time, and status. A rejection can include the reason. A created one can show “{channel} / {subchannel}.”

To file one: on **Manage communities**, choose **Help**. The dialog is **Help & Support** — “Request a channel and subchannel for your community.” An admin reviews it.

Field: **Your request** — “Describe the channel and subchannel you need, or any additional ones you want...”. **Submit**. Toast: “Support request submitted.” Empty text: “Please enter a description.”

### Public User Support

`/user-support` is a separate form: “User Support” / “How can we help you.”

| Field | Notes |
| --- | --- |
| **Category** | “Select a category”. Names are created in the admin panel. If none exist: “Support categories will appear here once an admin adds them.” |
| **Email** | “you@example.com” |
| **Phone** | “+1 555 000 0000” |
| **Your request** | “Tell us what you need help with…” |

**Submit request** stores it for admins under User Support Management. You do not get an in-app thread back on this form.

---

## 29. Delete your account

Read `/user-delete` first, then open `/delete-me` from **Profile → Security → Delete account** (or the public page while signed in).

**Back to security**. Title: **Delete account**.

If you own communities or watch groups, delete or transfer each one first. **Delete** on an item asks “Delete {name}? This cannot be undone.”

Then confirm:

- Password accounts: **Current password** — “Enter your password.”
- Social accounts: **Type DELETE to confirm**. You must type `DELETE`.

**Delete forever** removes the account, posts, listings, and personal data. Messages you sent can remain visible to the other person as **Deleted User**.

---

## 30. Limits at a glance

| Item | Limit |
| --- | --- |
| Username | 3–30; lowercase letters, numbers, `_`, `.` |
| Password | 8+ characters; uppercase, lowercase, and a number |
| Referral code | Optional; 4–32 letters or numbers; kept 14 days from a link |
| Email code | Exactly 6 digits |
| Post title | Optional; 200 characters |
| Post | Needs a title, text, or media |
| Post media | 8 images or videos; video at most 2 minutes |
| Report details | 1000 characters |
| Edit window | Set by an admin. Screen fallback is 60 minutes. After that, edit is locked. Delete of your own content stays allowed. Listing status can still change. |
| Community subchannels | 1 to 5 |
| Community images | Cover and each gallery image under 5 MB; gallery maximum 5 |
| Listing title | Required; 200 characters |
| Listing price | Required for paid listings; 0 or more. Free listings are 0 and labeled **Free**. |
| Listing currency | 3 characters; default USD |
| Listing photos | Images only; maximum 8 |
| Your listing statuses | Active, Sold, Draft |
| Conditions | New, Like New, Good, Fair, Poor |
| Chat attachments | Maximum 4 |
| Live event title | Required; 160 characters. Custom category 60. Chat 1000. Up to 6 people in the call. |
| Watch group name | Required; 100 characters. Participants minimum 2, default maximum 50 |
| Store name | Required; 80 characters. Description 2000. Phone 32. Email 254. |
| Bio | 500 characters |
| Feedback message | Optional; 1000 characters. Star rating required. |
| Profile required to finish | Gender, age range, country, state, city, postal code |
| Social-account deletion | Type `DELETE` |
| Banned words | An admin can block words in posts, comments, communities, and chat. The app rejects content that includes them. |
| Watermark | A download of someone else’s photo or video can include a Fointer mark. The file stored on Fointer is unchanged. Your own files can be exempt. |

---

## 31. Address index

| What | Path |
| --- | --- |
| User Guide | `/user-guide` |
| Home | `/` |
| Sign up / Log in | `/signup`, `/login` |
| Explore / Feed | `/explore`, `/feed` |
| Post | `/post/:slug` |
| Communities | `/communities`, `/communities/:id`, `/communities/manage` |
| Messages | `/messages`, `/messages/:id` |
| Marketplace | `/marketplace`, `/marketplace/my-listings`, `/marketplace/:id`, `/marketplace/promote/:id` |
| Free listings | `/free-listings`, `/free-listings/mine`, `/free-listings/:id` |
| Stores | `/stores`, `/store/:slug`, `/stores/manage`, `/stores/manage/:id` |
| Live events | `/live-events`, `/live-events/:id` |
| Watch groups | `/watch-groups`, `/watch-groups/:id` |
| Search | `/search` |
| Notifications | `/notifications` |
| Activity | `/my-activity` |
| Profile / public profile | `/profile`, `/users/:username` |
| Ad-free | `/subscription`, `/subscription/success` |
| Delete account | `/delete-me`, `/user-delete` |
| In-app support / public support | `/support`, `/user-support` |
| Policies | `/about`, `/contact-us`, `/how-to-use`, `/code-of-conduct`, `/network-use-cases`, `/privacy-policy`, `/terms-and-conditions`, `/user-agreement`, `/content-policy`, `/cookie-policy` |