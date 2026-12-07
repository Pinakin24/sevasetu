import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "@/constants/marketplace-theme";
import { styles } from "@/components/marketplace-styles";

type Screen = "home" | "bookings" | "provider" | "profile" | "quote" | "admin";
type IconName = keyof typeof Ionicons.glyphMap;
type Category = { label: string; icon: IconName; tint: string; group: string };
type Provider = {
  id: string;
  name: string;
  skill: string;
  price: string;
  basis: string;
  rating: string;
  reviews: number;
  distance: string;
  initials: string;
  tint: string;
  verified: boolean;
  available: string;
  category: string;
  area: "Anand" | "Vallabh Vidyanagar";
};
type Booking = {
  id: string;
  service: string;
  provider: string;
  when: string;
  status: string;
  price: string;
  demo?: boolean;
  rating?: number;
  address?: string;
  note?: string;
};

const categories: Category[] = [
  { label: "Cleaning", icon: "sparkles-outline", tint: palette.tealSoft, group: "Home" },
  { label: "Electrician", icon: "flash-outline", tint: palette.saffronSoft, group: "Home" },
  { label: "Plumber", icon: "water-outline", tint: palette.blue, group: "Home" },
  { label: "Cook", icon: "restaurant-outline", tint: palette.lilac, group: "Home" },
  { label: "Moving", icon: "cube-outline", tint: palette.saffronSoft, group: "Moving" },
  { label: "AC repair", icon: "snow-outline", tint: palette.blue, group: "Home" },
  { label: "Daily labour", icon: "construct-outline", tint: palette.tealSoft, group: "Work" },
  { label: "Office help", icon: "briefcase-outline", tint: palette.lilac, group: "Business" },
];

const providers: Provider[] = [
  { id: "p1", name: "Harsh Patel", skill: "Electrician · 6 yrs", price: "₹199", basis: "visit charge", rating: "4.9", reviews: 128, distance: "1.2 km", initials: "HP", tint: "#DDEBE2", verified: true, available: "Today, 4–6 pm", category: "Electrician", area: "Anand" },
  { id: "p2", name: "Meena Parmar", skill: "Home cleaning · 4 yrs", price: "₹499", basis: "from / visit", rating: "4.8", reviews: 96, distance: "0.8 km", initials: "MP", tint: "#F4E4D1", verified: true, available: "Today, 3–5 pm", category: "Cleaning", area: "Vallabh Vidyanagar" },
  { id: "p3", name: "Rakesh Solanki", skill: "Plumbing · 8 yrs", price: "₹249", basis: "visit charge", rating: "4.9", reviews: 74, distance: "2.1 km", initials: "RS", tint: "#DDE8EF", verified: true, available: "Tomorrow, 9 am", category: "Plumber", area: "Anand" },
  { id: "p4", name: "Nisha Desai", skill: "Cook · Gujarati & North Indian", price: "Get quote", basis: "scope-based", rating: "4.7", reviews: 52, distance: "1.6 km", initials: "ND", tint: "#E8E2F1", verified: true, available: "Tomorrow, 7 am", category: "Cook", area: "Vallabh Vidyanagar" },
  { id: "p5", name: "Aarav Movers", skill: "Shifting helpers · 5 crew", price: "Get quote", basis: "job-based", rating: "4.8", reviews: 61, distance: "2.4 km", initials: "AM", tint: "#F6E8CC", verified: true, available: "Today, 2–5 pm", category: "Moving", area: "Anand" },
  { id: "p6", name: "Vijay Technicals", skill: "AC & appliance repair", price: "₹299", basis: "inspection", rating: "4.8", reviews: 83, distance: "3.0 km", initials: "VT", tint: "#DCECE8", verified: true, available: "Tomorrow, 11 am", category: "AC repair", area: "Vallabh Vidyanagar" },
  { id: "p7", name: "Anand Work Crew", skill: "Daily labour · 2–8 people", price: "Get quote", basis: "per shift", rating: "4.6", reviews: 39, distance: "2.8 km", initials: "AW", tint: "#F4E3D7", verified: true, available: "Today, 8 am", category: "Daily labour", area: "Anand" },
  { id: "p8", name: "Care & Clean Team", skill: "Office cleaning · 3-person team", price: "Get quote", basis: "site-based", rating: "4.7", reviews: 28, distance: "3.4 km", initials: "CC", tint: "#E7E9D9", verified: false, available: "Tomorrow", category: "Office help", area: "Vallabh Vidyanagar" },
];

const demoOffers = [
  { id: "o1", name: "Anand Work Crew", initials: "AW", tint: "#F4E3D7", rating: "4.8", note: "Verified · 5-person team", total: "₹3,200", basis: "for 4 workers · 1 shift" },
  { id: "o2", name: "Shree Labour Services", initials: "SL", tint: "#E6EBD9", rating: "4.7", note: "Verified · 3 km away", total: "₹3,600", basis: "for 4 workers · 1 shift" },
  { id: "o3", name: "Patel & Sons Crew", initials: "PC", tint: "#E3EAF0", rating: "4.6", note: "Profile under review", total: "₹2,900", basis: "for 4 workers · 1 shift" },
];

function Icon({ name, size = 20, color = palette.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

function BrandMark({ size = 38 }: { size?: number }) {
  return (
    <View style={[styles.brandMark, { width: size, height: size, borderRadius: size * 0.34 }]}>
      <Icon name="git-network-outline" size={size * 0.55} color={palette.white} />
      <View style={styles.brandDot} />
    </View>
  );
}

function SectionTitle({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Pressable onPress={onPress} style={styles.textAction}><Text style={styles.textActionText}>{action}</Text><Icon name="chevron-forward" size={15} color={palette.teal} /></Pressable> : null}
    </View>
  );
}

function Avatar({ initials, tint, large = false }: { initials: string; tint: string; large?: boolean }) {
  return <View style={[styles.avatar, { backgroundColor: tint }, large && styles.avatarLarge]}><Text style={[styles.avatarText, large && styles.avatarTextLarge]}>{initials}</Text></View>;
}

function ProviderCard({ provider, onBook, onQuote }: { provider: Provider; onBook: (provider: Provider) => void; onQuote: (provider: Provider) => void }) {
  const quote = provider.price === "Get quote";
  return (
    <View style={styles.providerCard}>
      <View style={styles.providerTop}>
        <Avatar initials={provider.initials} tint={provider.tint} large />
        <View style={styles.providerIdentity}>
          <View style={styles.nameRow}><Text style={styles.providerName}>{provider.name}</Text>{provider.verified ? <Icon name="checkmark-circle" size={16} color={palette.green} /> : null}</View>
          <Text style={styles.providerSkill}>{provider.skill}</Text>
          <View style={styles.providerMeta}><Icon name="star" size={13} color="#E69A2A" /><Text style={styles.ratingText}>{provider.rating}</Text><Text style={styles.metaDot}>·</Text><Text style={styles.metaText}>{provider.reviews} reviews</Text><Text style={styles.metaDot}>·</Text><Text style={styles.metaText}>{provider.distance}</Text></View>
        </View>
        <View style={styles.priceBlock}><Text style={styles.providerPrice}>{provider.price}</Text><Text style={styles.priceBasis}>{quote ? "" : provider.basis}</Text></View>
      </View>
      <View style={styles.availabilityRow}><View style={styles.availableDot} /><Text style={styles.availableText}>{provider.available}</Text><Text style={styles.verifiedLabel}>{provider.verified ? "Identity reviewed" : "Review pending"}</Text></View>
      <View style={styles.providerActions}>
        <Pressable style={styles.outlineButton} onPress={() => onQuote(provider)}><Text style={styles.outlineButtonText}>{quote ? "Request quote" : "View details"}</Text></Pressable>
        <Pressable style={styles.smallPrimaryButton} onPress={() => quote ? onQuote(provider) : onBook(provider)}><Text style={styles.smallPrimaryText}>{quote ? "Ask price" : "Book"}</Text><Icon name="arrow-forward" size={15} color={palette.white} /></Pressable>
      </View>
    </View>
  );
}

function BookingCard({ booking, onPress, onComplete }: { booking: Booking; onPress: () => void; onComplete: () => void }) {
  return (
    <View style={styles.bookingCard}>
      <Pressable onPress={onPress}>
        <View style={styles.bookingTop}><View style={styles.bookingIcon}><Icon name="calendar-outline" size={20} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.bookingService}>{booking.service}</Text><Text style={styles.bookingProvider}>{booking.provider}</Text></View><View style={[styles.statusPill, booking.status === "Confirmed" ? styles.statusGood : styles.statusDone]}><Text style={[styles.statusText, booking.status === "Confirmed" ? styles.statusGoodText : styles.statusDoneText]}>{booking.status}</Text></View></View>
        <View style={styles.bookingDetails}><View style={{ flex: 1 }}><Text style={styles.bookingWhen}><Icon name="time-outline" size={14} color={palette.muted} />  {booking.when}</Text>{booking.address ? <Text style={styles.bookingWhen}>{booking.address}</Text> : null}</View><Text style={styles.bookingPrice}>{booking.price}</Text></View>
        <View style={styles.bookingFoot}><Text style={styles.bookingId}>{booking.demo ? "Sample booking" : `Request ${booking.id}`}</Text><Text style={styles.detailsLink}>Details <Icon name="chevron-forward" size={13} color={palette.teal} /></Text></View>
      </Pressable>
      {booking.status === "Confirmed" ? <Pressable onPress={onComplete} style={styles.reviewCompleteButton}><Icon name="checkmark-circle-outline" size={15} color={palette.teal} /><Text style={styles.reviewCompleteText}>Confirm completion & leave a review</Text></Pressable> : booking.status === "Completed" ? booking.rating ? <Text style={styles.reviewedLabel}><Icon name="star" size={13} color="#E69A2A" />  Your sample rating: {booking.rating}/5</Text> : <Pressable onPress={onComplete} style={styles.reviewCompleteButton}><Icon name="star-outline" size={15} color={palette.teal} /><Text style={styles.reviewCompleteText}>Rate this provider</Text></Pressable> : null}
    </View>
  );
}

export default function HomeScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const [screen, setScreen] = useState<Screen>("home");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedLocality, setSelectedLocality] = useState<"Anand" | "Vallabh Vidyanagar">("Anand");
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [bookingProvider, setBookingProvider] = useState<Provider | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [bookingSlot, setBookingSlot] = useState("Today · 4–6 pm");
  const [bookingAddress, setBookingAddress] = useState("Anand · sample address");
  const [bookingNote, setBookingNote] = useState("Please call before arriving.");
  const [paymentChoice, setPaymentChoice] = useState("Pay after service");
  const [bookingView, setBookingView] = useState<"upcoming" | "past">("upcoming");
  const [bookings, setBookings] = useState<Booking[]>([
    { id: "SS-1048", service: "Bathroom tap repair", provider: "Harsh Patel", when: "Today · 5:00–6:00 pm", status: "Confirmed", price: "₹349", demo: true },
    { id: "SS-1037", service: "AC inspection", provider: "Vijay Technicals", when: "Yesterday · 11:00 am", status: "Completed", price: "₹299", demo: true, rating: 5 },
  ]);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [taskText, setTaskText] = useState("Move boxes and a study table");
  const [crewSize, setCrewSize] = useState("4");
  const [isAvailable, setIsAvailable] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [providerProfileName, setProviderProfileName] = useState("Harsh Patel");
  const [providerSkillInput, setProviderSkillInput] = useState("Electrician · fan installation");
  const [providerAreaInput, setProviderAreaInput] = useState("Anand · within 5 km");
  const [providerReviewStatus, setProviderReviewStatus] = useState("sample approved");
  const [leadState, setLeadState] = useState<Record<string, string>>({});
  const [adminApproved, setAdminApproved] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  const filteredProviders = useMemo(() => providers.filter((provider) => {
    const matchesCategory = categoryFilter === "All" || provider.category === categoryFilter;
    const matchesLocality = provider.area === selectedLocality;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || `${provider.name} ${provider.skill} ${provider.category}`.toLowerCase().includes(q);
    return matchesCategory && matchesSearch && matchesLocality;
  }), [categoryFilter, search, selectedLocality]);
  const visibleBookings = bookings.filter((booking) => bookingView === "past" ? booking.status === "Completed" : booking.status !== "Completed");

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  };

  const startQuote = () => {
    setQuoteSubmitted(false);
    setScreen("quote");
  };

  const confirmBooking = () => {
    if (!bookingProvider) return;
    const next: Booking = {
      id: `SS-${1200 + bookings.length}`,
      service: bookingProvider.category,
      provider: bookingProvider.name,
      when: bookingSlot.replace("Today · ", "Today, ").replace("Tomorrow · ", "Tomorrow, "),
      status: "Confirmed",
      price: bookingProvider.price,
      address: bookingAddress,
      note: bookingNote,
    };
    setBookings((items) => [next, ...items]);
    setBookingProvider(null);
    setScreen("bookings");
    showToast("Booking request added to your demo list");
  };

  const acceptOffer = (offer: (typeof demoOffers)[number]) => {
    const next: Booking = { id: `SS-${1200 + bookings.length}`, service: "Moving helpers · 1 shift", provider: offer.name, when: "Tomorrow, 9:00 am", status: "Confirmed", price: offer.total };
    setBookings((items) => [next, ...items]);
    setScreen("bookings");
    showToast("Quote accepted in this preview");
  };

  const submitReview = () => {
    if (!reviewBooking) return;
    setBookings((items) => items.map((item) => item.id === reviewBooking.id ? { ...item, status: "Completed", rating: reviewStars } : item));
    setBookingView("past");
    setReviewBooking(null);
    setReviewText("");
    showToast(`Thanks for your ${reviewStars}-star sample review`);
  };

  const topHeader = (title?: string, back = false) => (
    <View style={styles.topHeader}>
      <View style={styles.headerBrand}>
        {back ? <Pressable onPress={() => setScreen("home")} style={styles.backButton}><Icon name="arrow-back" size={20} color={palette.ink} /></Pressable> : <BrandMark />}
        <View><Text style={styles.brandName}>{title ?? "sevasetu"}</Text><Text style={styles.brandSub}>{title ? `${selectedLocality} · Gujarat` : "LOCAL HELP, MADE SIMPLE"}</Text></View>
      </View>
      {!back ? <Pressable onPress={() => setLocationPickerOpen(true)} style={styles.locationChip}><Icon name="location" size={14} color={palette.teal} /><View><Text style={styles.locationCity}>{selectedLocality}</Text><Text style={styles.locationArea}>Gujarat</Text></View><Icon name="chevron-down" size={14} color={palette.muted} /></Pressable> : <View style={styles.demoChip}><View style={styles.demoDot} /><Text style={styles.demoText}>Preview</Text></View>}
    </View>
  );

  const renderHome = () => (
    <>
      {topHeader()}
      <View style={styles.demoBanner}><Icon name="information-circle-outline" size={15} color={palette.teal} /><Text style={styles.demoBannerText}>Illustrative preview · no live bookings, verification or payments</Text></View>
      <View style={styles.heroCard}>
        <View style={styles.heroOrb} /><View style={styles.heroMini}><Icon name="sparkles" size={13} color={palette.saffron} /><Text style={styles.heroMiniText}>GOOD HELP, CLOSE BY</Text></View>
        <Text style={styles.heroTitle}>A hand nearby.{"\n"}A little more peace of mind.</Text>
        <Text style={styles.heroCopy}>Find trusted local help for home, work and the in-between.</Text>
        <Pressable style={styles.heroButton} onPress={startQuote}><Text style={styles.heroButtonText}>Post a work request</Text><Icon name="arrow-forward" size={16} color={palette.tealDark} /></Pressable>
        <View style={styles.heroTrust}><Icon name="shield-checkmark" size={14} color="#D9E9DF" /><Text style={styles.heroTrustText}>Profiles reviewed by our local team*</Text></View>
      </View>
      <View style={styles.searchWrap}><Icon name="search" size={19} color={palette.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="What do you need help with?" placeholderTextColor="#929B96" style={styles.searchInput} returnKeyType="search"/><Pressable onPress={() => setCategoryFilter("All")}><Icon name="options-outline" size={19} color={palette.teal} /></Pressable></View>
      <SectionTitle title="Browse services" action="See all" onPress={() => setCategoryFilter("All")} />
      <View style={styles.categoryGrid}>{categories.map((category) => <Pressable key={category.label} style={styles.categoryItem} onPress={() => { setCategoryFilter(category.label); }}><View style={[styles.categoryIcon, { backgroundColor: category.tint }]}><Icon name={category.icon} size={22} color={palette.teal} /></View><Text style={styles.categoryLabel}>{category.label}</Text></Pressable>)}</View>
      <View style={styles.localProof}><View style={styles.localIcon}><Icon name="people-outline" size={18} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.localProofTitle}>Local people. Clear expectations.</Text><Text style={styles.localProofCopy}>Compare availability and price basis before you decide.</Text></View><Icon name="chevron-forward" size={17} color={palette.muted} /></View>
      <SectionTitle title={categoryFilter === "All" ? "Available near you" : `${categoryFilter} near you`} action={categoryFilter === "All" ? "All services" : "Clear filter"} onPress={() => setCategoryFilter("All")} />
      <Text style={styles.sectionHint}>{selectedLocality} · sample provider profiles</Text>
      {filteredProviders.length ? filteredProviders.slice(0, 5).map((provider) => <ProviderCard key={provider.id} provider={provider} onBook={setBookingProvider} onQuote={startQuote} />) : <View style={styles.emptyCard}><Icon name="search-outline" size={24} color={palette.muted} /><Text style={styles.emptyTitle}>No sample providers found</Text><Text style={styles.emptyCopy}>Try a different service or search term.</Text><Pressable onPress={() => { setCategoryFilter("All"); setSearch(""); }}><Text style={styles.textActionText}>Reset search</Text></Pressable></View>}
      <View style={styles.quotePrompt}><View style={styles.quotePromptIcon}><Icon name="chatbubbles-outline" size={21} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.quotePromptTitle}>Need a team or a custom job?</Text><Text style={styles.quotePromptCopy}>Share the details and compare sample quotes.</Text></View><Pressable onPress={startQuote} style={styles.roundArrow}><Icon name="arrow-forward" size={16} color={palette.teal} /></Pressable></View>
      <View style={styles.footnote}><Icon name="information-circle-outline" size={14} color={palette.muted} /><Text style={styles.footnoteText}>*Verification wording and provider details are sample UI content, not real checks.</Text></View>
    </>
  );

  const renderBookings = () => (
    <>
      {topHeader("My bookings", true)}
      <View style={styles.pageIntro}><Text style={styles.pageEyebrow}>YOUR PLANS, IN ONE PLACE</Text><Text style={styles.pageTitle}>Bookings</Text><Text style={styles.pageSubtitle}>Follow a request from confirmation through completion.</Text></View>
      <View style={styles.segmentRow}><Pressable style={bookingView === "upcoming" ? styles.segmentActive : styles.segmentInactive} onPress={() => setBookingView("upcoming")}><Text style={bookingView === "upcoming" ? styles.segmentActiveText : styles.segmentInactiveText}>Upcoming ({bookings.filter((booking) => booking.status !== "Completed").length})</Text></Pressable><Pressable style={bookingView === "past" ? styles.segmentActive : styles.segmentInactive} onPress={() => setBookingView("past")}><Text style={bookingView === "past" ? styles.segmentActiveText : styles.segmentInactiveText}>Past ({bookings.filter((booking) => booking.status === "Completed").length})</Text></Pressable></View>
      {visibleBookings.length ? visibleBookings.map((booking) => <BookingCard key={booking.id} booking={booking} onPress={() => showToast(`${booking.id} · ${booking.status} · ${booking.address ?? "local area"} · ${booking.note ?? "sample scope"}`)} onComplete={() => { setReviewStars(5); setReviewBooking(booking); }} />) : <View style={styles.emptyCard}><Icon name="calendar-outline" size={23} color={palette.muted} /><Text style={styles.emptyTitle}>No bookings in this view</Text><Text style={styles.emptyCopy}>New demo requests will appear here.</Text></View>}
      {bookingView === "upcoming" ? <View style={styles.statusTimeline}><Text style={styles.timelineTitle}>What happens next?</Text><View style={styles.timelineItem}><View style={styles.timelineCheck}><Icon name="checkmark" size={12} color={palette.white} /></View><View style={styles.timelineLine} /><View><Text style={styles.timelineStep}>Request received</Text><Text style={styles.timelineCopy}>Your booking is in the provider&apos;s queue.</Text></View></View><View style={styles.timelineItem}><View style={styles.timelineHollow} /><View style={styles.timelineLine} /><View><Text style={styles.timelineStep}>Work completed</Text><Text style={styles.timelineCopy}>Confirm the job, then leave a review.</Text></View></View><View style={styles.timelineItem}><View style={styles.timelineHollow} /><View><Text style={styles.timelineStep}>Rate your experience</Text><Text style={styles.timelineCopy}>Help neighbours book with confidence.</Text></View></View></View> : null}
      <Pressable style={styles.supportCard} onPress={() => showToast("Support entry point · demo only")}><View style={styles.supportIcon}><Icon name="headset-outline" size={20} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.supportTitle}>Need a hand with this booking?</Text><Text style={styles.supportCopy}>Reach local customer support</Text></View><Icon name="chevron-forward" size={17} color={palette.muted} /></Pressable>
      <Text style={styles.footnoteText}>Demo bookings are stored only in this screen session. No provider or payment system is connected.</Text>
    </>
  );

  const renderProvider = () => (
    <>
      {topHeader("Provider space", true)}
      <View style={styles.providerHero}><View><Text style={styles.pageEyebrowLight}>YOUR LOCAL WORKDAY</Text><Text style={styles.providerHeroTitle}>Good work starts{`\n`}with a clear profile.</Text></View><View style={styles.providerHeroMark}><Icon name="briefcase" size={26} color={palette.saffron} /></View><Text style={styles.providerHeroNote}>A sample provider dashboard · not connected to real leads or payouts.</Text></View>
      <View style={styles.availabilityCard}><View style={styles.availabilityCopy}><View style={styles.availabilityHead}><View style={[styles.availableDot, !isAvailable && { backgroundColor: palette.muted }]} /><Text style={styles.availabilityTitle}>{isAvailable ? "Available for work" : "Taking a break"}</Text></View><Text style={styles.availabilityHint}>{isAvailable ? "You can receive local requests" : "New requests are paused"}</Text></View><Switch value={isAvailable} onValueChange={setIsAvailable} trackColor={{ false: "#D5D9D4", true: "#A7D1BD" }} thumbColor={isAvailable ? palette.green : "#F7F7F5"} /></View>
      <View style={styles.metricRow}><View style={styles.metricCard}><Text style={styles.metricValue}>₹4,850</Text><Text style={styles.metricLabel}>This month*</Text></View><View style={styles.metricCard}><Text style={styles.metricValue}>12</Text><Text style={styles.metricLabel}>Jobs done*</Text></View><View style={styles.metricCard}><Text style={styles.metricValue}>4.8 <Icon name="star" size={14} color="#E69A2A" /></Text><Text style={styles.metricLabel}>Sample rating</Text></View></View>
      <View style={styles.providerProfileCard}><Avatar initials="HP" tint="#DDEBE2" large /><View style={{ flex: 1 }}><Text style={styles.providerName}>{providerProfileName}</Text><Text style={styles.providerSkill}>{providerSkillInput} · {selectedLocality}</Text><View style={styles.reviewState}><Icon name="checkmark-circle" size={14} color={palette.green} /><Text style={styles.reviewStateText}>Profile review: {providerReviewStatus}</Text></View></View><Pressable onPress={() => setOnboardingOpen((open) => !open)}><Icon name="create-outline" size={19} color={palette.teal} /></Pressable></View>
      <View style={styles.onboardingCard}><Pressable onPress={() => setOnboardingOpen((open) => !open)} style={styles.onboardingHeading}><Text style={styles.earningsTitle}>Provider setup</Text><Text style={styles.earningsTag}>3 OF 4</Text></Pressable><View style={styles.progressTrack}><View style={styles.progressFill} /></View><Text style={styles.onboardingSummary}>{onboardingOpen ? "Add profile details and request a sample review." : "Skills · service area · availability · identity review"}</Text>{onboardingOpen ? <View style={styles.onboardingList}><Text style={styles.onboardingFieldLabel}>Name</Text><TextInput value={providerProfileName} onChangeText={setProviderProfileName} style={styles.onboardingInput} /><Text style={styles.onboardingFieldLabel}>Skills</Text><TextInput value={providerSkillInput} onChangeText={setProviderSkillInput} style={styles.onboardingInput} /><Text style={styles.onboardingFieldLabel}>Service area and radius</Text><TextInput value={providerAreaInput} onChangeText={setProviderAreaInput} style={styles.onboardingInput} /><Text style={styles.onboardingPending}>Identity documents: not uploaded in this preview.</Text><Pressable onPress={() => setProviderReviewStatus("pending review · demo only")} style={styles.outlineButton}><Text style={styles.outlineButtonText}>Submit profile for sample review</Text></Pressable></View> : null}<View style={styles.onboardingAction}><Text style={styles.textActionText}>{onboardingOpen ? "Hide setup" : "Review setup checklist"}</Text><Icon name={onboardingOpen ? "chevron-up" : "chevron-down"} size={14} color={palette.teal} /></View></View>
      <SectionTitle title="New requests" action="See all" onPress={() => showToast("Showing sample requests for this prototype")} />
      {[{ id: "lead1", skill: "Ceiling fan installation", meta: "Vallabh Vidyanagar · Today, 5–7 pm", pay: "Quote requested" }, { id: "lead2", skill: "Switchboard repair", meta: "Anand · Tomorrow, 10 am", pay: "₹250 visit charge" }].map((lead) => <View key={lead.id} style={styles.leadCard}><View style={styles.leadTop}><View style={styles.leadIcon}><Icon name="flash-outline" size={18} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.leadTitle}>{lead.skill}</Text><Text style={styles.leadMeta}>{lead.meta}</Text></View><Text style={styles.leadPrice}>{lead.pay}</Text></View><Text style={styles.leadDescription}>Customer note: please call before you come. Exact scope to confirm with customer.</Text><View style={styles.leadActions}>{leadState[lead.id] ? <Text style={styles.leadStateText}><Icon name="checkmark-circle" size={15} color={palette.green} /> {leadState[lead.id]}</Text> : <><Pressable style={styles.outlineButton} onPress={() => setLeadState((old) => ({ ...old, [lead.id]: "Passed on" }))}><Text style={styles.outlineButtonText}>Decline</Text></Pressable><Pressable style={styles.smallPrimaryButton} onPress={() => setLeadState((old) => ({ ...old, [lead.id]: lead.pay === "Quote requested" ? "Quote sent · ₹450–₹650" : "Request accepted" }))}><Text style={styles.smallPrimaryText}>{lead.pay === "Quote requested" ? "Send quote" : "Accept request"}</Text><Icon name="arrow-forward" size={15} color={palette.white} /></Pressable></>}</View></View>)}
      <View style={styles.earningsCard}><View style={styles.earningsHeading}><Text style={styles.earningsTitle}>Earnings overview</Text><Text style={styles.earningsTag}>SAMPLE</Text></View><View style={styles.earningsLine}><Text style={styles.earningsLabel}>Completed work</Text><Text style={styles.earningsValue}>₹4,850</Text></View><View style={styles.earningsLine}><Text style={styles.earningsLabel}>Platform fee (illustrative)</Text><Text style={styles.earningsFee}>− ₹485</Text></View><View style={styles.earningsDivider} /><View style={styles.earningsLine}><Text style={styles.earningsNetLabel}>Example net</Text><Text style={styles.earningsNet}>₹4,365</Text></View><Text style={styles.earningsNote}>No actual jobs, commissions or payouts are processed.</Text></View>
      <View style={styles.providerFooter}><Icon name="shield-checkmark-outline" size={17} color={palette.teal} /><Text style={styles.providerFooterText}>Keep your skills and service area up to date to get the right requests.</Text></View>
    </>
  );

  const renderProfile = () => (
    <>
      {topHeader("Your account", true)}
      <View style={styles.profileWelcome}><View style={styles.profileAvatar}><Icon name="person" size={28} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.profileName}>Neighbour preview</Text><Text style={styles.profileSubtitle}>Sign-in is not connected in this prototype</Text></View><Pressable style={styles.signinButton} onPress={() => showToast("Sign-in is not active in this prototype")}><Text style={styles.signinText}>Sign in</Text></Pressable></View>
      <View style={styles.profileOptions}><Pressable style={styles.profileOption} onPress={() => showToast("Choose a saved Anand area in a live app")}><View style={styles.optionIcon}><Icon name="location-outline" size={19} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.optionTitle}>Your location</Text><Text style={styles.optionSubtitle}>Anand, Gujarat</Text></View><Icon name="chevron-forward" size={16} color={palette.muted} /></Pressable><Pressable style={styles.profileOption} onPress={() => showToast("Language settings will be available in the live app")}><View style={styles.optionIcon}><Icon name="language-outline" size={19} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.optionTitle}>Language</Text><Text style={styles.optionSubtitle}>English · Gujarati-ready design</Text></View><Icon name="chevron-forward" size={16} color={palette.muted} /></Pressable><Pressable style={styles.profileOption} onPress={() => showToast("Customer support entry point · demo only")}><View style={styles.optionIcon}><Icon name="headset-outline" size={19} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.optionTitle}>Help & support</Text><Text style={styles.optionSubtitle}>We&apos;re here to help</Text></View><Icon name="chevron-forward" size={16} color={palette.muted} /></Pressable></View>
      <View style={styles.workCta}><View style={styles.workCtaIcon}><Icon name="briefcase-outline" size={20} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.workCtaTitle}>Offer your skills locally</Text><Text style={styles.workCtaCopy}>Manage your availability, quotes and work.</Text></View><Pressable onPress={() => setScreen("provider")} style={styles.roundArrow}><Icon name="arrow-forward" size={16} color={palette.teal} /></Pressable></View>
      <Text style={styles.adminEyebrow}>INTERNAL PREVIEW</Text><Pressable onPress={() => setScreen("admin")} style={styles.adminEntry}><View style={styles.adminIcon}><Icon name="settings-outline" size={19} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.optionTitle}>Admin operations preview</Text><Text style={styles.optionSubtitle}>Provider review · exceptions · complaints</Text></View><Icon name="chevron-forward" size={16} color={palette.muted} /></Pressable>
      <Text style={styles.profileDisclaimer}>This app preview is designed for Anand and Vallabh Vidyanagar. Availability, trust checks, payment and support are illustrative only.</Text>
    </>
  );

  const renderQuote = () => (
    <>
      {topHeader("Request a quote", true)}
      {!quoteSubmitted ? <>
        <View style={styles.pageIntro}><Text style={styles.pageEyebrow}>CUSTOM WORK, CLEAR QUOTES</Text><Text style={styles.pageTitle}>Tell us what you need.</Text><Text style={styles.pageSubtitle}>Share a few details so providers can send comparable offers.</Text></View>
        <View style={styles.formCard}><Text style={styles.formLabel}>What kind of help?</Text><View style={styles.formSelect}><Icon name="cube-outline" size={18} color={palette.teal} /><Text style={styles.formSelectText}>Moving helpers · 1 shift</Text><Icon name="chevron-down" size={16} color={palette.muted} /></View><Text style={styles.formLabel}>Describe the work</Text><TextInput value={taskText} onChangeText={setTaskText} multiline style={styles.descriptionInput} placeholder="Add the job details" placeholderTextColor="#8D9690"/><View style={styles.formSplit}><View style={{ flex: 1 }}><Text style={styles.formLabel}>People needed</Text><View style={styles.formSelect}><Icon name="people-outline" size={17} color={palette.teal} /><TextInput value={crewSize} onChangeText={setCrewSize} keyboardType="number-pad" style={styles.crewInput} /><Text style={styles.formSelectText}>workers</Text></View></View><View style={{ flex: 1 }}><Text style={styles.formLabel}>When</Text><Pressable style={styles.formSelect} onPress={() => showToast("Date picker · sample scheduling only")}><Icon name="calendar-outline" size={17} color={palette.teal} /><Text style={styles.formSelectText}>Tomorrow</Text><Icon name="chevron-down" size={14} color={palette.muted} /></Pressable></View></View><Text style={styles.formLabel}>Where should the team go?</Text><Pressable style={styles.formSelect} onPress={() => showToast("Anand location selected for this preview")}><Icon name="location-outline" size={17} color={palette.teal} /><Text style={styles.formSelectText}>{selectedLocality} · Gujarat</Text><Icon name="chevron-down" size={14} color={palette.muted} /></Pressable><Text style={styles.formFootnote}>You will be able to compare offers before accepting. No request is sent outside this prototype.</Text></View>
        <Pressable style={styles.fullPrimaryButton} onPress={() => setQuoteSubmitted(true)}><Text style={styles.fullPrimaryText}>See sample quotes</Text><Icon name="arrow-forward" size={17} color={palette.white} /></Pressable>
        <View style={styles.quoteSafety}><Icon name="shield-checkmark-outline" size={17} color={palette.teal} /><Text style={styles.quoteSafetyText}>Review each provider&apos;s profile and agree the full job scope before confirming.</Text></View>
      </> : <>
        <View style={styles.quoteSuccess}><View style={styles.successMark}><Icon name="checkmark" size={24} color={palette.white} /></View><Text style={styles.pageEyebrow}>SAMPLE REQUEST READY</Text><Text style={styles.pageTitle}>Compare your offers.</Text><Text style={styles.pageSubtitle}>For “{taskText || "moving help"}” · {crewSize || "4"} workers · Anand</Text></View>
        <SectionTitle title="3 sample offers" action="Edit request" onPress={() => setQuoteSubmitted(false)} />
        {demoOffers.map((offer) => <View key={offer.id} style={styles.offerCard}><View style={styles.providerTop}><Avatar initials={offer.initials} tint={offer.tint} large /><View style={styles.providerIdentity}><Text style={styles.providerName}>{offer.name}</Text><Text style={styles.providerSkill}>{offer.note}</Text><View style={styles.providerMeta}><Icon name="star" size={13} color="#E69A2A" /><Text style={styles.ratingText}>{offer.rating}</Text><Text style={styles.metaDot}>·</Text><Text style={styles.metaText}>Anand area</Text></View></View><View style={styles.priceBlock}><Text style={styles.providerPrice}>{offer.total}</Text><Text style={styles.priceBasis}>estimate</Text></View></View><View style={styles.offerBasis}><Icon name="information-circle-outline" size={15} color={palette.muted} /><Text style={styles.offerBasisText}>{offer.basis} · confirm materials and timing with provider</Text></View><Pressable style={styles.smallPrimaryButton} onPress={() => acceptOffer(offer)}><Text style={styles.smallPrimaryText}>Choose this offer</Text><Icon name="arrow-forward" size={15} color={palette.white} /></Pressable></View>)}
        <Text style={styles.footnoteText}>Offers are fabricated demo content; no providers were contacted.</Text>
      </>}
    </>
  );

  const renderAdmin = () => (
    <>
      {topHeader("Operations preview", true)}
      <View style={styles.pageIntro}><Text style={styles.pageEyebrow}>INTERNAL TOOLS · SAMPLE DATA</Text><Text style={styles.pageTitle}>Keep the local loop healthy.</Text><Text style={styles.pageSubtitle}>A compact view for reviewing supply and resolving exceptions.</Text></View>
      <View style={styles.adminStats}><View><Text style={styles.metricValue}>12</Text><Text style={styles.metricLabel}>Profiles to review</Text></View><View><Text style={styles.metricValue}>3</Text><Text style={styles.metricLabel}>Open exceptions</Text></View><View><Text style={styles.metricValue}>2</Text><Text style={styles.metricLabel}>Support cases</Text></View></View>
      <SectionTitle title="Provider review queue" action="See queue" onPress={() => showToast("Showing illustrative queue items")} />
      {[{ id: "profile1", title: "Care & Clean Team", subtitle: "Office cleaning · documents pending", tag: "Needs review" }, { id: "profile2", title: "Shree Labour Services", subtitle: "Moving helpers · profile submitted", tag: "New" }].map((item) => <View style={styles.adminCard} key={item.id}><View style={styles.adminRow}><Avatar initials={item.title.slice(0, 2).toUpperCase()} tint="#E7E9D9" /><View style={{ flex: 1 }}><Text style={styles.providerName}>{item.title}</Text><Text style={styles.leadMeta}>{item.subtitle}</Text></View><Text style={styles.adminTag}>{adminApproved.includes(item.id) ? "Reviewed" : item.tag}</Text></View><View style={styles.adminActions}><Pressable style={styles.outlineButton} onPress={() => showToast("Provider review details · sample") }><Text style={styles.outlineButtonText}>View profile</Text></Pressable><Pressable style={styles.smallPrimaryButton} onPress={() => setAdminApproved((old) => [...old, item.id])}><Text style={styles.smallPrimaryText}>{adminApproved.includes(item.id) ? "Reviewed" : "Mark reviewed"}</Text><Icon name="checkmark" size={15} color={palette.white} /></Pressable></View></View>)}
      <SectionTitle title="Booking exceptions" />
      <View style={styles.adminCard}><View style={styles.adminRow}><View style={[styles.leadIcon, { backgroundColor: palette.saffronSoft }]}><Icon name="alert-circle-outline" size={18} color="#A56B11" /></View><View style={{ flex: 1 }}><Text style={styles.providerName}>Provider running late</Text><Text style={styles.leadMeta}>Sample booking SS-1048 · customer waiting</Text></View><Text style={styles.urgentTag}>Open</Text></View><Pressable style={styles.adminResolve} onPress={() => showToast("Exception marked for follow-up in this preview")}><Text style={styles.textActionText}>Mark for follow-up</Text><Icon name="arrow-forward" size={15} color={palette.teal} /></Pressable></View>
      <SectionTitle title="Customer support" />
      <View style={styles.adminCard}><View style={styles.adminRow}><View style={styles.leadIcon}><Icon name="chatbubble-ellipses-outline" size={18} color={palette.teal} /></View><View style={{ flex: 1 }}><Text style={styles.providerName}>Scope clarification</Text><Text style={styles.leadMeta}>Sample case · moving helpers · 20 min ago</Text></View></View><Pressable style={styles.adminResolve} onPress={() => showToast("Support case opened in demo view")}><Text style={styles.textActionText}>Open case</Text><Icon name="arrow-forward" size={15} color={palette.teal} /></Pressable></View>
      <View style={styles.adminNote}><Icon name="lock-closed-outline" size={16} color={palette.teal} /><Text style={styles.adminNoteText}>This internal preview uses fabricated queue data. No account review or customer action is actually performed.</Text></View>
    </>
  );

  const isTab = ["home", "bookings", "provider", "profile"].includes(screen);
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.flex} contentContainerStyle={[styles.page, screen === "home" && styles.homePage]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {screen === "home" && renderHome()}
          {screen === "bookings" && renderBookings()}
          {screen === "provider" && renderProvider()}
          {screen === "profile" && renderProfile()}
          {screen === "quote" && renderQuote()}
          {screen === "admin" && renderAdmin()}
          <View style={{ height: 20 }} />
        </ScrollView>
        {isTab ? <View style={[styles.bottomBar, { paddingBottom: Math.max(safeAreaInsets.bottom, 7) }]}>
          {[{ key: "home" as const, label: "Explore", icon: "compass-outline" as IconName }, { key: "bookings" as const, label: "Bookings", icon: "calendar-clear-outline" as IconName }, { key: "provider" as const, label: "For work", icon: "briefcase-outline" as IconName }, { key: "profile" as const, label: "You", icon: "person-outline" as IconName }].map((item) => <Pressable key={item.key} onPress={() => setScreen(item.key)} style={styles.bottomItem}><View style={[styles.bottomIconWrap, screen === item.key && styles.bottomIconActive]}><Icon name={item.icon} size={20} color={screen === item.key ? palette.white : palette.muted} /></View><Text style={[styles.bottomLabel, screen === item.key && styles.bottomLabelActive]}>{item.label}</Text></Pressable>)}
        </View> : null}
        {toast ? <View style={styles.toast}><Icon name="information-circle" size={17} color={palette.white} /><Text style={styles.toastText}>{toast}</Text></View> : null}
      </KeyboardAvoidingView>
      <Modal visible={!!bookingProvider} animationType="slide" transparent onRequestClose={() => setBookingProvider(null)}>
        <View style={styles.modalScrim}><View style={styles.bookingSheet}><View style={styles.sheetHandle} /><View style={styles.sheetHeading}><View><Text style={styles.pageEyebrow}>BOOK A LOCAL SERVICE</Text><Text style={styles.sheetTitle}>{bookingProvider?.category ?? "Service"}</Text></View><Pressable onPress={() => setBookingProvider(null)} style={styles.closeButton}><Icon name="close" size={20} color={palette.ink} /></Pressable></View>
          {bookingProvider ? <View style={styles.sheetProvider}><Avatar initials={bookingProvider.initials} tint={bookingProvider.tint} /><View style={{ flex: 1 }}><Text style={styles.providerName}>{bookingProvider.name}</Text><Text style={styles.providerSkill}>{bookingProvider.skill}</Text></View><Text style={styles.providerPrice}>{bookingProvider.price}</Text></View> : null}
          <Text style={styles.formLabel}>Choose a time</Text><View style={styles.slotRow}>{["Today · 4–6 pm", "Today · 6–8 pm", "Tomorrow · 9 am"].map((slot) => <Pressable key={slot} onPress={() => setBookingSlot(slot)} style={[styles.slotChip, bookingSlot === slot && styles.slotChipActive]}><Text style={[styles.slotText, bookingSlot === slot && styles.slotTextActive]}>{slot}</Text></Pressable>)}</View>
          <Text style={styles.formLabel}>Service address</Text><View style={styles.sheetAddress}><Icon name="location-outline" size={18} color={palette.teal} /><TextInput value={bookingAddress} onChangeText={setBookingAddress} placeholder="Street or landmark, Anand" placeholderTextColor="#929B96" style={styles.addressInput} /></View>
          <Text style={styles.formLabel}>Job details</Text><TextInput value={bookingNote} onChangeText={setBookingNote} multiline placeholder="Tell the provider what needs doing" placeholderTextColor="#929B96" style={styles.bookingNoteInput} />
          <Text style={styles.formLabel}>Payment preference</Text><View style={styles.paymentOptions}>{["Pay after service", "UPI (demo)"].map((method) => <Pressable key={method} onPress={() => setPaymentChoice(method)} style={[styles.paymentOption, paymentChoice === method && styles.paymentOptionActive]}><View style={[styles.radioOuter, paymentChoice === method && styles.radioOuterActive]}>{paymentChoice === method ? <View style={styles.radioInner} /> : null}</View><Text style={styles.paymentText}>{method}</Text></Pressable>)}</View>
          <Text style={styles.formFootnote}>No charge is made. Price shown is a sample visit/starting price; parts and added work need provider agreement.</Text>
          <Pressable style={styles.fullPrimaryButton} onPress={confirmBooking}><Text style={styles.fullPrimaryText}>Confirm demo booking</Text><Icon name="arrow-forward" size={17} color={palette.white} /></Pressable>
        </View></View>
      </Modal>
      <Modal visible={!!reviewBooking} animationType="slide" transparent onRequestClose={() => setReviewBooking(null)}>
        <View style={styles.modalScrim}><View style={styles.bookingSheet}><View style={styles.sheetHandle} /><View style={styles.sheetHeading}><View><Text style={styles.pageEyebrow}>JOB COMPLETED</Text><Text style={styles.sheetTitle}>How did it go?</Text></View><Pressable onPress={() => setReviewBooking(null)} style={styles.closeButton}><Icon name="close" size={20} color={palette.ink} /></Pressable></View><Text style={styles.pageSubtitle}>{reviewBooking?.service} · {reviewBooking?.provider}</Text><Text style={styles.formLabel}>Your rating</Text><View style={styles.starRatingRow}>{[1, 2, 3, 4, 5].map((star) => <Pressable key={star} accessibilityLabel={`${star} star${star === 1 ? "" : "s"}`} onPress={() => setReviewStars(star)}><Icon name={star <= reviewStars ? "star" : "star-outline"} size={31} color="#E69A2A" /></Pressable>)}</View><Text style={styles.formLabel}>Share a note (optional)</Text><TextInput value={reviewText} onChangeText={setReviewText} multiline placeholder="What should a neighbour know?" placeholderTextColor="#929B96" style={styles.reviewInput} /><Text style={styles.formFootnote}>Your review stays in this preview only. No public rating is submitted.</Text><Pressable style={styles.fullPrimaryButton} onPress={submitReview}><Text style={styles.fullPrimaryText}>Submit sample review</Text><Icon name="arrow-forward" size={17} color={palette.white} /></Pressable></View></View>
      </Modal>
      <Modal visible={locationPickerOpen} animationType="fade" transparent onRequestClose={() => setLocationPickerOpen(false)}>
        <View style={styles.modalScrim}><View style={styles.bookingSheet}><View style={styles.sheetHandle} /><Text style={styles.pageEyebrow}>LAUNCH AREA</Text><Text style={styles.sheetTitle}>Choose your locality</Text><Text style={styles.pageSubtitle}>Sample provider listings update with your selection.</Text>{(["Anand", "Vallabh Vidyanagar"] as const).map((area) => <Pressable key={area} style={styles.areaChoice} onPress={() => { setSelectedLocality(area); setBookingAddress(`${area} · sample address`); setCategoryFilter("All"); setLocationPickerOpen(false); }}><View style={styles.optionIcon}><Icon name="location-outline" size={18} color={palette.teal} /></View><Text style={styles.areaChoiceText}>{area}, Gujarat</Text>{selectedLocality === area ? <Icon name="checkmark-circle" size={19} color={palette.green} /> : <Icon name="chevron-forward" size={17} color={palette.muted} />}</Pressable>)}</View></View>
      </Modal>
    </SafeAreaView>
  );
}
