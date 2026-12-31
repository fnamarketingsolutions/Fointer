import { Link } from "react-router-dom";

const linkClass = "text-fo-accent hover:underline";

const topics = [
  { id: "topic1", label: "Join Fointer" },
  { id: "topic2", label: "Find or start a community" },
  { id: "topic3", label: "Post, reply and share" },
  { id: "topic4", label: "Connect with people" },
  { id: "topic5", label: "Buy, sell or give something away" },
  { id: "topic6", label: "Manage your account and get help" },
];

function AppLink({ to, children }) {
  return (
    <Link to={to} className={linkClass}>
      {children}
    </Link>
  );
}

function BackToTopics() {
  return (
    <p className="pt-2">
      <a href="#top" className={linkClass}>
        Back to topics ↑
      </a>
    </p>
  );
}

export default function UserGuide() {
  return (
    <div
      id="top"
      className="bg-fo-bg text-fo-text min-h-screen py-16 font-sans relative overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-fo-accent/10 rounded-full blur-[180px] pointer-events-none z-0" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        <header className="space-y-4 pt-4">
          <span className="text-[11px] font-semibold tracking-[0.25em] text-fo-accent uppercase px-4 py-1.5 rounded-full border border-fo-accent/30 bg-fo-surface/80 inline-block">
            Member guide
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif text-fo-text leading-tight">
            Getting started with{" "}
            <span className="italic font-normal text-fo-accent">Fointer</span>
          </h1>
          <p className="text-fo-muted text-sm sm:text-base font-light leading-relaxed">
            Find people who share your interests, join a conversation or show
            others what you make and sell. You can{" "}
            <AppLink to="/explore">explore public posts</AppLink> before you
            sign up.
          </p>
          <aside className="border-l-4 border-fo-accent bg-fo-surface/80 px-4 py-3 text-sm text-fo-text font-light leading-relaxed">
            On your phone, tap your profile picture to open the menu after you
            log in. On a computer, look for the menu on the left.
          </aside>
          <nav
            aria-label="Guide topics"
            className="grid sm:grid-cols-2 gap-3 rounded-2xl border border-fo-border bg-fo-surface/80 p-4"
          >
            {topics.map((topic) => (
              <a key={topic.id} href={`#${topic.id}`} className={linkClass}>
                {topic.label}
              </a>
            ))}
          </nav>
        </header>

        <section className="space-y-4">
          <h2
            id="topic1"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Join Fointer
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I sign up?
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              Open <AppLink to="/signup">Sign up</AppLink>. Enter your full name
              and email address. Choose a username without spaces, such as{" "}
              <strong className="text-fo-text font-medium">ada.bakes</strong>.
            </li>
            <li>
              Choose a password with at least eight characters, including a
              capital letter, a lowercase letter and a number. Enter it again to
              confirm.
            </li>
            <li>
              If a friend invited you, check that their referral code appears or
              enter it yourself. You can leave this blank. Tap{" "}
              <strong className="text-fo-text font-medium">Create account</strong>.
            </li>
            <li>
              Check your email for a six-digit code. Enter it on Fointer and tap{" "}
              <strong className="text-fo-text font-medium">Verify & Login</strong>.
              If it hasn’t arrived, check your spam folder or tap{" "}
              <strong className="text-fo-text font-medium">Resend OTP</strong> to
              get another code.
            </li>
          </ol>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            You can also sign up with Google or Facebook. When you come back, use
            the same option to <AppLink to="/login">log in</AppLink>.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            What should I do first?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/communities">Communities</AppLink> and search for
            something you enjoy, like cooking or football. Join one group, read
            its rules and introduce yourself. A simple question is an easy way to
            start.
          </p>
          <aside className="border-l-4 border-fo-accent bg-fo-surface/80 px-4 py-3 text-sm text-fo-text font-light leading-relaxed">
            Try asking “I’m learning to bake bread. Which recipe would you
            recommend for a beginner?”
          </aside>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I introduce myself on my profile?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/profile">Profile</AppLink>, fill in the requested
            details and tap{" "}
            <strong className="text-fo-text font-medium">Save profile</strong>.
            You can add your interests and a short introduction in{" "}
            <strong className="text-fo-text font-medium">Bio</strong>.
          </p>
          <BackToTopics />
        </section>

        <section className="space-y-4">
          <h2
            id="topic2"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Find or start a community
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I join?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            In <AppLink to="/communities">Communities</AppLink>, choose{" "}
            <strong className="text-fo-text font-medium">Discover</strong>. Search
            by name or browse by topic. What you do next depends on the group.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              <strong className="text-fo-text font-medium">Public</strong> — Tap{" "}
              <strong className="text-fo-text font-medium">Join</strong> to become
              a member right away.
            </li>
            <li>
              <strong className="text-fo-text font-medium">By request</strong> —
              Tap{" "}
              <strong className="text-fo-text font-medium">Request to join</strong>
              . You can add a short message. Check{" "}
              <strong className="text-fo-text font-medium">Requests</strong> to see
              whether you’ve been accepted.
            </li>
            <li>
              <strong className="text-fo-text font-medium">By invitation</strong> —
              These groups don’t appear in search. Ask the owner for an
              invitation, then open{" "}
              <strong className="text-fo-text font-medium">Invites</strong> and tap{" "}
              <strong className="text-fo-text font-medium">Accept</strong>.
            </li>
          </ul>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Find your groups under{" "}
            <strong className="text-fo-text font-medium">Joined</strong>. To leave
            a group you belong to, choose{" "}
            <strong className="text-fo-text font-medium">Leave</strong>.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            Where are the posts from my groups?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/feed">Feed</AppLink> and select{" "}
            <strong className="text-fo-text font-medium">For you</strong> to see
            posts from communities you’ve joined. Select{" "}
            <strong className="text-fo-text font-medium">Discover</strong> to see
            public posts from across Fointer. Use{" "}
            <strong className="text-fo-text font-medium">Filters</strong> to narrow
            the list by interest.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I start my own community?
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              Open{" "}
              <AppLink to="/communities/manage">Manage communities</AppLink> and
              tap{" "}
              <strong className="text-fo-text font-medium">Create Community</strong>
              .
            </li>
            <li>
              Pick a broad topic, called a{" "}
              <strong className="text-fo-text font-medium">channel</strong>, then
              choose one to five related topics, called{" "}
              <strong className="text-fo-text font-medium">subchannels</strong>.
            </li>
            <li>
              Name your community. Add a cover picture, a short description and a
              few rules so people know what to expect.
            </li>
            <li>
              Choose who can join, then tap{" "}
              <strong className="text-fo-text font-medium">Create Community</strong>
              . For a family group you want to keep out of search, choose{" "}
              <strong className="text-fo-text font-medium">Private-Invite</strong>.
            </li>
          </ol>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Can’t find the right topic? Choose{" "}
            <strong className="text-fo-text font-medium">Help</strong> in{" "}
            <strong className="text-fo-text font-medium">Manage communities</strong>{" "}
            and describe what you need. Check{" "}
            <AppLink to="/support">Support</AppLink> for updates on that request.
          </p>
          <BackToTopics />
        </section>

        <section className="space-y-4">
          <h2
            id="topic3"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Post, reply and share
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I share a photo, video or idea?
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              Open the community you want to post in and tap{" "}
              <strong className="text-fo-text font-medium">Create Post</strong>.
              You can also start from your feed and choose a community or{" "}
              <strong className="text-fo-text font-medium">No community</strong>.
            </li>
            <li>
              Write your message. You can add a title and up to eight photos or
              videos in total. Keep each video to two minutes or less.
            </li>
            <li>
              Tap <strong className="text-fo-text font-medium">Preview</strong> to
              see how it looks. Only you can see the preview. Choose{" "}
              <strong className="text-fo-text font-medium">Edit</strong> to make
              changes, then check the community name and tap{" "}
              <strong className="text-fo-text font-medium">Post</strong>.
            </li>
          </ol>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            To mention someone, type{" "}
            <strong className="text-fo-text font-medium">@</strong> followed by at
            least two letters of their name and select the right person.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I join a conversation?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Tap <strong className="text-fo-text font-medium">Like</strong> to show
            appreciation,{" "}
            <strong className="text-fo-text font-medium">Comment</strong> to add
            your thoughts or{" "}
            <strong className="text-fo-text font-medium">Reply</strong> to answer
            someone directly. If you’re asked to join the community first, open
            its name and follow the steps to join.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I find something again?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Tap <strong className="text-fo-text font-medium">Save</strong> on a
            post or the bookmark on a listing. To find it later, open{" "}
            <AppLink to="/my-activity">My Activity History</AppLink> and choose{" "}
            <strong className="text-fo-text font-medium">Saved</strong>. The same
            page also keeps track of your posts, comments and likes.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I send a post to a friend?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Tap <strong className="text-fo-text font-medium">Share</strong>.
            Choose <strong className="text-fo-text font-medium">Copy link</strong>{" "}
            to paste it into WhatsApp, or{" "}
            <strong className="text-fo-text font-medium">
              Send in Fointer chat
            </strong>{" "}
            to send it in an existing conversation. Your friend may need to join
            the community to see the post.
          </p>
          <BackToTopics />
        </section>

        <section className="space-y-4">
          <h2
            id="topic4"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Connect with people
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I follow someone or make a call?
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              Tap a person’s name or find them using{" "}
              <AppLink to="/search">Search</AppLink>. Open their profile and
              choose <strong className="text-fo-text font-medium">Follow</strong>{" "}
              or <strong className="text-fo-text font-medium">Message</strong>.
            </li>
            <li>
              To chat, write a message and tap{" "}
              <strong className="text-fo-text font-medium">Send message</strong>.
              Find the conversation again in{" "}
              <AppLink to="/messages">Messages</AppLink>.
            </li>
            <li>
              To call, open the conversation and choose{" "}
              <strong className="text-fo-text font-medium">Audio call</strong> or{" "}
              <strong className="text-fo-text font-medium">Video call</strong>.
              Allow microphone or camera access if asked. Tap{" "}
              <strong className="text-fo-text font-medium">End call</strong> when
              you’re done.
            </li>
          </ol>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I invite someone to Fointer?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/profile">Profile</AppLink> and find{" "}
            <strong className="text-fo-text font-medium">Your referral link</strong>
            . Tap <strong className="text-fo-text font-medium">Share</strong> and
            choose WhatsApp, or tap{" "}
            <strong className="text-fo-text font-medium">Copy</strong> and paste
            the link into a message. You can also send your code for your friend
            to enter when signing up.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            Can we follow a match together?
          </h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              <strong className="text-fo-text font-medium">For text chat</strong>,
              open <AppLink to="/watch-groups">Watch Groups</AppLink>, find a
              group and tap{" "}
              <strong className="text-fo-text font-medium">Join & chat</strong>.
              To start your own, tap{" "}
              <strong className="text-fo-text font-medium">Create</strong>, name
              the group and choose public or private. Check{" "}
              <strong className="text-fo-text font-medium">Invites</strong> for
              private groups.
            </li>
            <li>
              <strong className="text-fo-text font-medium">
                For live commentary
              </strong>
              , open <AppLink to="/live-events">Live Events</AppLink> and tap{" "}
              <strong className="text-fo-text font-medium">Join event</strong>.
              Type a comment or choose{" "}
              <strong className="text-fo-text font-medium">Join audio</strong> or{" "}
              <strong className="text-fo-text font-medium">Join video</strong> if
              the host offers it.
            </li>
          </ul>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            A Watch Group is a place to chat while you watch. You’ll need your
            own way to watch the match.
          </p>
          <BackToTopics />
        </section>

        <section className="space-y-4">
          <h2
            id="topic5"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Buy, sell or give something away
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I contact a seller?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Log in and open <AppLink to="/marketplace">Marketplace</AppLink>.
            Search for an item or browse by category. Open a listing, check the
            price, currency, condition and location, then tap{" "}
            <strong className="text-fo-text font-medium">Contact seller</strong>.
            Send your question and look for the reply in{" "}
            <strong className="text-fo-text font-medium">Messages</strong>.
          </p>
          <aside className="border-l-4 border-fo-accent bg-fo-surface/80 px-4 py-3 text-sm text-fo-text font-light leading-relaxed">
            Buyers and sellers arrange payment and delivery directly. Fointer
            doesn’t collect or hold the purchase money or ship the item. Check
            the item and agree on the details before paying.
          </aside>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I sell something?
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              In <strong className="text-fo-text font-medium">Marketplace</strong>,
              tap <strong className="text-fo-text font-medium">Sell</strong>. Add
              a title, description, price and currency. Check the currency before
              posting, especially if you’re pricing in naira.
            </li>
            <li>
              Choose a category, condition and location. Add up to eight photos.
              If you have a store, select it to display the item there.
            </li>
            <li>
              Create the listing. When the item sells, open{" "}
              <strong className="text-fo-text font-medium">My listings</strong>,
              select the item and tap{" "}
              <strong className="text-fo-text font-medium">Mark as sold</strong>.
            </li>
          </ol>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            <strong className="text-fo-text font-medium">Promote</strong> is
            optional. The fee pays for extra visibility for your listing. It’s
            separate from the price a buyer pays you.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            What if I want to give it away?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/free-listings">Items for Free</AppLink> and tap{" "}
            <strong className="text-fo-text font-medium">Give away</strong>.
            Describe the item and arrange pickup directly with the person who
            wants it.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            Can I display my products together?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/stores/manage">Your storefronts</AppLink> and tap{" "}
            <strong className="text-fo-text font-medium">Create store</strong>.
            Enter your store name and category. Add a description, logo and cover
            photo, then create the store. Share its link with customers. To
            browse other shops, visit <AppLink to="/stores">Stores</AppLink>.
          </p>
          <BackToTopics />
        </section>

        <section className="space-y-4 pb-6">
          <h2
            id="topic6"
            className="text-2xl sm:text-3xl font-serif text-fo-text border-t-2 border-fo-accent pt-6 scroll-mt-24"
          >
            Manage your account and get help
          </h2>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            I forgot my password. What do I do?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            On <AppLink to="/login">Log in</AppLink>, tap{" "}
            <strong className="text-fo-text font-medium">Forgot?</strong> Enter
            your email and choose{" "}
            <strong className="text-fo-text font-medium">Send reset code</strong>.
            Enter the six-digit code from your email, type your new password
            twice and tap{" "}
            <strong className="text-fo-text font-medium">Update password</strong>.
            If you joined with Google or Facebook, use that sign-in option
            instead.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            Where can I check alerts or change my settings?
          </h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-fo-muted font-light leading-relaxed">
            <li>
              Tap the <strong className="text-fo-text font-medium">bell</strong>{" "}
              to see <AppLink to="/notifications">Notifications</AppLink>. Choose{" "}
              <strong className="text-fo-text font-medium">Unread</strong> to
              catch up on what you missed.
            </li>
            <li>
              Under{" "}
              <strong className="text-fo-text font-medium">
                Profile → Security
              </strong>
              , you can hide the names of people you follow or who follow you.
              The totals stay visible.
            </li>
            <li>
              Under{" "}
              <strong className="text-fo-text font-medium">
                Profile → Ad-Free
              </strong>
              , choose{" "}
              <strong className="text-fo-text font-medium">
                Manage subscription
              </strong>{" "}
              to see your plan or cancel renewal. Sponsored Marketplace listings
              still appear with this plan.
            </li>
          </ul>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I stop unwanted contact?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open the person’s profile and tap{" "}
            <strong className="text-fo-text font-medium">Block</strong>. To undo
            it, open{" "}
            <strong className="text-fo-text font-medium">
              Profile → Blocked
            </strong>{" "}
            and tap <strong className="text-fo-text font-medium">Unblock</strong>.
            To flag a post, comment, listing or conversation for review, choose{" "}
            <strong className="text-fo-text font-medium">Report</strong>, select a
            reason and tap{" "}
            <strong className="text-fo-text font-medium">Submit</strong>.
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            How do I close my account?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Read the{" "}
            <AppLink to="/user-delete">account deletion instructions</AppLink>{" "}
            first. If you own a community or Watch Group, transfer ownership or
            delete the group before continuing. Open{" "}
            <strong className="text-fo-text font-medium">
              Profile → Security → Delete account
            </strong>{" "}
            and follow the instructions.
          </p>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            <strong className="text-fo-text font-medium">Delete forever</strong>{" "}
            is permanent. Messages you sent may still appear to other people
            under the name “Deleted User.”
          </p>
          <h3 className="text-lg font-medium text-fo-accent font-serif">
            Still need help?
          </h3>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            Open <AppLink to="/user-support">User Support</AppLink>. You can use
            the form even if you can’t log in. Choose a category, enter your
            contact details, explain what happened and tap{" "}
            <strong className="text-fo-text font-medium">Submit request</strong>.
            Include what you tapped and any error you saw. Keep your password and
            verification codes private.
          </p>
          <p className="text-sm text-fo-muted font-light leading-relaxed">
            For suggestions about Fointer, open{" "}
            <strong className="text-fo-text font-medium">
              Profile → Feedback
            </strong>
            . To ask for a new community topic, use{" "}
            <strong className="text-fo-text font-medium">
              Manage communities → Help
            </strong>
            .
          </p>
          <BackToTopics />
        </section>
      </div>
    </div>
  );
}
