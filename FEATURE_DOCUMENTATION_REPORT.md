
# CortexAI Mobile Application - Complete Feature Documentation Report

**Application Name:** CortexAI (SocialSync Mobile)  
**Platform:** React Native / Expo SDK 57  
**Architecture:** Cross-platform mobile client (iOS, Android, Web)  
**Backend API:** `https://mobile-backend-omega.vercel.app/api`  
**Authentication:** JWT-based with OAuth 2.0 (Google, GitHub)  
**Primary Language:** TypeScript  
**State Management:** React Context + Hooks  
**Navigation:** React Navigation v7 (Bottom Tabs + Stack + Drawer)

---

## A. Application Overview

### Purpose
CortexAI is an AI-powered social media management platform that enables users to create, schedule, and publish content across multiple social platforms (LinkedIn, Facebook, Instagram, X/Twitter) using AI-assisted content generation, automated scheduling, and comprehensive analytics.

### Core Value Proposition
- **AI-First Content Creation:** Generate strategic content using AI Thought Studio with niche-specific topic suggestions, tone customization, and audience targeting
- **Multi-Platform Publishing:** Unified composer for LinkedIn, Facebook, Instagram, and X/Twitter with platform-specific format support
- **Automation Engine:** Configurable automation levels (Manual, Semi-Auto, Full Auto) with trigger-based scheduling
- **Analytics & Insights:** Cross-platform performance tracking with AI-generated actionable insights
- **Queue Management:** Full post lifecycle management (draft → queue → scheduled → published)

### Technology Stack
| Layer | Technology |
|-------|------------|
| Framework | Expo SDK 57 / React Native 0.86.3 |
| Navigation | React Navigation v7 (Bottom Tabs, Stack, Drawer) |
| State | React Context (AuthContext) + useState/useReducer |
| API Client | Axios with interceptors (JWT auth, error handling) |
| Storage | Expo SecureStore + AsyncStorage (dual persistence) |
| OAuth | expo-auth-session + expo-web-browser (PKCE flow) |
| Media | expo-image-picker, expo-document-picker |
| Date/Time | @react-native-community/datetimepicker |
| Icons | @expo/vector-icons (Ionicons, MaterialCommunityIcons) |
| Build | TypeScript 6.0, ESLint |

### Backend API Endpoints Used
| Category | Endpoints |
|----------|-----------|
| **Auth** | `POST /auth/login`, `POST /auth/register`, `POST /auth/google`, `POST /auth/github`, `POST /auth/link`, `GET /auth/me` |
| **Posts** | `GET /posts`, `GET /posts/queue`, `POST /posts`, `PUT /posts/queue/:id/approve|reject`, `POST /posts/:id/publish|retry`, `DELETE /posts/:id` |
| **AI** | `POST /ai/generate`, `POST /ai/refine`, `POST /ai/suggest-topics`, `POST /ai/moderate`, `POST /ai/batch` |
| **Social** | `GET /social/accounts`, `DELETE /social/accounts/:id`, `GET /social/facebook/pages`, `POST /social/facebook/sync-pages`, `POST /social/{platform}/connect` |
| **Publishing** | `POST /social/linkedin/post/{text,article,image,video,document}`, `POST /social/facebook/post/{text,image,video}`, `POST /media/upload` |
| **Analytics** | `GET /analytics`, `GET /analytics/overview`, `GET /analytics/facebook`, `GET /analytics/insights`, `GET /analytics/export/pdf` |
| **Calendar** | `GET /calendar?start=&end=` |
| **Preferences** | `GET /preferences`, `PUT /preferences` |
| **User** | `GET /user/limits` |

### External Services
| Service | Purpose | Integration Method |
|---------|---------|-------------------|
| **Google OAuth** | User authentication | PKCE OAuth 2.0 via expo-auth-session |
| **GitHub OAuth** | User authentication | PKCE OAuth 2.0 via expo-auth-session |
| **LinkedIn API** | Post publishing (text, article, image, video, document) | Backend-mediated OAuth (mobile never holds secret) |
| **Facebook/Meta API** | Post publishing (text, image, video), Page insights | Backend-mediated OAuth, pages_show_list permission |
| **Instagram API** | Post publishing (planned) | Backend-mediated OAuth |
| **X/Twitter API** | Post publishing (planned) | Backend-mediated OAuth |
| **AI/LLM Backend** | Content generation, refinement, moderation, topic suggestions | Backend API endpoints (`/ai/*`) |

---

## B. Complete Feature List (18 Features)

### 1. User Authentication & Session Management
**Description:** Complete authentication system with email/password and OAuth providers (Google, GitHub), including secure token storage, automatic session restoration, and account linking.

**Screen:** `LoginScreen.tsx`, `RegisterScreen.tsx`  
**Key Components:** `AuthContext.tsx`, `useAuth` hook, `OAuthButton.tsx`, `FormField.tsx`  
**Backend API:** `/auth/login`, `/auth/register`, `/auth/google`, `/auth/github`, `/auth/link`, `/auth/me`  
**External Services:** Google OAuth 2.0, GitHub OAuth 2.0 (PKCE flow)  
**AI/LLM Usage:** None  
**Database/Models:** User (id, name, email, image, providers[])  
**Status:** ✅ **Complete** - Full implementation with secure storage, auto-restore, OAuth linking

---

### 2. Dashboard & Workspace Overview
**Description:** Central hub showing workspace metrics (total posts, published, scheduled, queued), recent posts with status indicators, and quick actions for content creation and AI batch generation.

**Screen:** `DashboardScreen.tsx`  
**Key Components:** Stat cards grid, hero section, recent posts list, action panel (Compose, Trigger AI)  
**Backend API:** `GET /analytics`, `GET /posts?limit=5`, `POST /ai/batch`  
**External Services:** None (consumes backend analytics)  
**AI/LLM Usage:** Triggers backend AI batch generation (`/ai/batch`)  
**Database/Models:** Analytics totals, Post[]  
**Status:** ✅ **Complete** - Real-time metrics, pull-to-refresh, navigation to Composer/Automation

---

### 3. AI Content Composer (ComposerParityScreen)
**Description:** Multi-step content creation wizard with AI Thought Studio (topic suggestions, generation, refinement) and manual writing mode. Supports 5 content formats (text, image, article, document, video) with platform-specific publishing.

**Screen:** `ComposerParityScreen.tsx`  
**Key Components:** 4-step wizard (Method → AI Studio → Polish & Media → Publish), format chips, media pickers, refinement actions, platform selection, schedule/queue options  
**Backend API:** 
- AI: `/ai/suggest-topics`, `/ai/generate`, `/ai/refine`, `/ai/moderate`
- Media: `/media/upload`
- Publishing: `/social/linkedin/post/*`, `/social/facebook/post/*`, `/posts`
**External Services:** 
- LinkedIn API (text, article, image, video, document posts)
- Facebook API (text, image, video posts)
- Expo ImagePicker (gallery access)
- Expo DocumentPicker (PDF selection)
**AI/LLM Usage:** 
- Topic suggestion based on niche
- Content generation with tone, audience, goal, format, platform
- Refinement actions (hook, shorten, expand, hashtags)
- Content moderation (safety check)
**Database/Models:** Post (content, postType, platforms, status, scheduledFor, mediaUrl, linkUrl, title)  
**Status:** ✅ **Complete** - Full parity with web composer, all 5 formats, LinkedIn reauth handling, multipart uploads

---

### 4. Legacy Composer (ComposerScreen)
**Description:** Simplified single-screen composer for quick draft creation with basic AI generation.

**Screen:** `ComposerScreen.tsx`  
**Key Components:** Platform selector, content input, AI generate button, save to queue  
**Backend API:** `POST /ai/generate`, `POST /posts`  
**External Services:** None  
**AI/LLM Usage:** Basic generation via `/ai/generate`  
**Database/Models:** Post (draft status)  
**Status:** ⚠️ **Partial/Legacy** - Basic functionality, superseded by ComposerParityScreen

---

### 5. Content Calendar
**Description:** Monthly calendar view showing scheduled posts with day selection detail view. Displays post count indicators on dates.

**Screen:** `CalendarScreen.tsx`  
**Key Components:** Month grid navigation, day cells with event dots, selected day detail list  
**Backend API:** `GET /calendar?start=&end=`  
**External Services:** None  
**AI/LLM Usage:** None  
**Database/Models:** Calendar events/posts with date/scheduledAt  
**Status:** ✅ **Complete** - Month navigation, event filtering, detail view

---

### 6. Post Queue & History Management
**Description:** Comprehensive post management with filtering (status, format), bulk actions (approve, reject, publish, retry, delete), and real-time status tracking.

**Screen:** `QueueScreen.tsx`  
**Key Components:** Status tabs (All, Published, Queue, Scheduled), format filters, post cards with actions per status  
**Backend API:** `GET /posts`, `GET /posts/queue`, `PUT /posts/queue/:id/approve|reject`, `POST /posts/:id/publish|retry`, `DELETE /posts/:id`  
**External Services:** None  
**AI/LLM Usage:** None  
**Database/Models:** Post (_id, content, status, postType, platforms, lastError, scheduledFor, publishedAt)  
**Status:** ✅ **Complete** - Full CRUD with status-based action availability

---

### 7. Analytics & Performance Tracking
**Description:** Multi-tab analytics dashboard with overview metrics, platform-specific views (LinkedIn, Facebook), AI insights, and PDF export capability.

**Screen:** `AnalyticsScreen.tsx`  
**Key Components:** Period selector (Today/7d/30d/90d), tab navigation (Overview/LinkedIn/Facebook/AI Insights), metric cards, bar charts, Facebook page post analytics, PDF export  
**Backend API:** `GET /analytics/overview`, `GET /analytics/facebook`, `GET /analytics/insights`, `GET /analytics/export/pdf`  
**External Services:** Expo FileSystem (PDF download), StorageAccessFramework (Android)  
**AI/LLM Usage:** AI Insights tab consumes backend-generated insights (`/analytics/insights`)  
**Database/Models:** Analytics totals, comparisons, chartData, formatBreakdown, Facebook page/posts/metrics  
**Status:** ✅ **Complete** - Full implementation with PDF export, platform-specific views, AI insights

---

### 8. Social Platform Connections
**Description:** OAuth-based account linking for 4 platforms (LinkedIn, X/Twitter, Facebook, Instagram) with Facebook Page management and sync.

**Screen:** `ConnectScreen.tsx`  
**Key Components:** Platform cards (connected/disconnected states), Facebook page sync, page listing  
**Backend API:** `GET /social/accounts`, `DELETE /social/accounts/:id`, `GET /social/facebook/pages`, `POST /social/facebook/sync-pages`, `GET /social/{platform}/connect`  
**External Services:** 
- LinkedIn OAuth (backend-mediated)
- Facebook/Meta OAuth (pages_show_list permission)
- Instagram OAuth (configured, backend-dependent)
- X/Twitter OAuth (configured, backend-dependent)
- Expo WebBrowser (OAuth flow)
**AI/LLM Usage:** None  
**Database/Models:** SocialAccount (_id, platform, platformUsername, name), FacebookPage[]  
**Status:** ⚠️ **Partial** - LinkedIn & Facebook fully implemented; Instagram & X UI present but backend endpoints unverified

---

### 9. Automation Control Center
**Description:** Sophisticated automation configuration with 3 modes (Manual, Semi-Auto, Full Auto), trigger-based scheduling, AI content preferences, and platform/account targeting.

**Screen:** `AutomationScreen.tsx`  
**Key Components:** Mode selector, trigger grid (days × times), frequency config, date range, timezone, platform/account selection, AI preferences (niche, brand, audience, tone, goals, content types, media preference, topic include/exclude)  
**Backend API:** `GET /preferences`, `PUT /preferences`, `GET /social/accounts`  
**External Services:** None  
**AI/LLM Usage:** Configures backend AI generation parameters (tone, goals, content types, media preference, topics)  
**Database/Models:** Preferences (automationLevel, postingSchedule, timezone, preferredPlatforms, selectedAccountIds, industryNiche, brandName, audienceType, contentGoals, contentTone, preferredContentTypes, mediaPreference, topicPreferences, excludedTopics)  
**Status:** ✅ **Complete** - Full feature set with validation, IANA timezone support, trigger management

---

### 10. Settings & Account Management
**Description:** User settings including connected OAuth accounts (Google, GitHub), automation toggles, n8n webhook URL, and logout.

**Screen:** `SettingsScreen.tsx`  
**Key Components:** Connected accounts section, automation switches (autoApprove, schedulingEnabled, emailNotifications), webhook URL input, logout confirmation  
**Backend API:** `GET /preferences`, `PUT /preferences`, `POST /auth/link` (via AuthContext)  
**External Services:** Google OAuth, GitHub OAuth (account linking)  
**AI/LLM Usage:** None  
**Database/Models:** Preferences, User.providers  
**Status:** ⚠️ **Partial** - OAuth linking UI present but `handleLink` shows Alert placeholder instead of actual OAuth flow

---

### 11. More Screen (Navigation Hub)
**Description:** Secondary navigation screen providing quick access to Queue, Connect, Automation, Settings, and Sign Out.

**Screen:** `MoreScreen.tsx`  
**Key Components:** User profile header, navigation cards, sign out button  
**Backend API:** None (uses AuthContext for logout)  
**External Services:** None  
**AI/LLM Usage:** None  
**Database/Models:** User (from AuthContext)  
**Status:** ✅ **Complete** - Simple navigation wrapper

---

### 12. Mobile Navigation (Drawer + Bottom Tabs)
**Description:** Hybrid navigation with bottom tab bar (Dashboard, Composer, Connect, Settings) and slide-out drawer for secondary screens (Analytics, Calendar, Queue, Automation).

**Screens:** `AppNavigator.tsx`, `MobileDrawer.tsx`  
**Key Components:** BottomTabNavigator, NativeStackNavigator, Drawer with sections (Insights, Content, Automation), user profile, daily quota display, logout  
**Backend API:** `GET /user/limits` (for quota display)  
**External Services:** None  
**AI/LLM Usage:** None  
**Database/Models:** User limits (postsToday/postsLimit, aiCallsToday/aiCallsLimit)  
**Status:** ✅ **Complete** - Full navigation with quota display, deep linking support

---

### 13. AI Content Generation Pipeline
**Description:** Backend-integrated AI services for topic suggestion, content generation, refinement, and moderation.

**Screens:** Used in `ComposerParityScreen.tsx`, `DashboardScreen.tsx` (trigger), `AutomationScreen.tsx` (config)  
**Key Components:** API calls to `/ai/*` endpoints  
**Backend API:** 
- `POST /ai/suggest-topics` - Niche-based topic ideation
- `POST /ai/generate` - Full content generation (topic, tone, audience, goal, format, platform)
- `POST /ai/refine` - Content refinement (hook, shorten, expand, hashtags)
- `POST /ai/moderate` - Safety/content policy check
- `POST /ai/batch` - Bulk generation trigger
**External Services:** Backend LLM (provider unspecified)  
**AI/LLM Usage:** Core feature - all content intelligence powered by backend AI  
**Database/Models:** AI request/response payloads  
**Status:** ✅ **Complete** - Full pipeline integrated in Composer, configurable in Automation

---

### 14. Media Handling & Upload
**Description:** Image/video/document selection, preview, and multipart upload to backend for scheduled publishing.

**Screens:** `ComposerParityScreen.tsx`  
**Key Components:** ImagePicker (images/videos), DocumentPicker (PDF), preview components, multipart FormData upload  
**Backend API:** `POST /media/upload` (multipart/form-data)  
**External Services:** Expo ImagePicker, Expo DocumentPicker, Expo FileSystem  
**AI/LLM Usage:** None (media is user-provided)  
**Database/Models:** Media URLs returned from upload, attached to Post  
**Status:** ✅ **Complete** - Full support for images, videos, PDFs with preview and upload

---

### 15. LinkedIn Reauthentication Handling
**Description:** Graceful handling of expired LinkedIn tokens with user-friendly reconnect flow.

**Screens:** `ComposerParityScreen.tsx`, `ConnectScreen.tsx`  
**Key Components:** `handleLinkedInReauthRequired()` alert, navigation to Connect with reconnect param, auto-initiate OAuth  
**Backend API:** Error code `LINKEDIN_REAUTH_REQUIRED` detection in API interceptor, `/social/linkedin/connect`  
**External Services:** LinkedIn OAuth (backend-mediated)  
**AI/LLM Usage:** None  
**Database/Models:** SocialAccount (LinkedIn)  
**Status:** ✅ **Complete** - Interceptor preserves session, dedicated reconnect UX

---

### 16. Daily Quota Tracking
**Description:** Real-time display of daily usage limits (posts, AI calls) in navigation drawer.

**Screens:** `MobileDrawer.tsx`  
**Key Components:** Quota section in drawer, `loadLimits()` effect  
**Backend API:** `GET /user/limits`  
**External Services:** None  
**AI/LLM Usage:** Tracks AI call consumption  
**Database/Models:** User limits (postsToday, postsLimit, aiCallsToday, aiCallsLimit)  
**Status:** ✅ **Complete** - Loads on mount, displays in drawer

---

### 17. PDF Analytics Export
**Description:** Downloadable PDF reports of analytics data for selected periods.

**Screens:** `AnalyticsScreen.tsx`  
**Key Components:** Export button with download state, `exportPdf()` function  
**Backend API:** `GET /analytics/export/pdf?period=`  
**External Services:** Expo FileSystem (downloadAsync), StorageAccessFramework (Android scoped storage)  
**AI/LLM Usage:** Report includes AI insights if available  
**Database/Models:** Analytics data for period  
**Status:** ✅ **Complete** - Cross-platform download with Android scoped storage support

---

### 18. Secure Token Storage & Session Persistence
**Description:** Dual-layer token storage (SecureStore + AsyncStorage) with automatic migration and restoration.

**Screens:** `AuthContext.tsx`  
**Key Components:** `persistSession()`, `clearSession()`, `restoreSession()`  
**Backend API:** None (client-side only)  
**External Services:** Expo SecureStore, AsyncStorage  
**AI/LLM Usage:** None  
**Database/Models:** Token, User (local storage only)  
**Status:** ✅ **Complete** - Robust persistence with fallback, cleanup on 401 (non-social)

---

## C. Feature Summary Table

| # | Feature | Screen(s) | Backend Endpoints | External Services | AI/LLM | Status |
|---|---------|-----------|-------------------|-------------------|--------|--------|
| 1 | User Authentication | Login, Register, AuthContext | /auth/* | Google, GitHub OAuth | No | ✅ Complete |
| 2 | Dashboard | DashboardScreen | /analytics, /posts, /ai/batch | None | Trigger only | ✅ Complete |
| 3 | AI Composer (Full) | ComposerParityScreen | /ai/*, /media/upload, /social/*/post/*, /posts | LinkedIn, Facebook, ImagePicker, DocumentPicker | Full pipeline | ✅ Complete |
| 4 | Legacy Composer | ComposerScreen | /ai/generate, /posts | None | Basic | ⚠️ Legacy |
| 5 | Content Calendar | CalendarScreen | /calendar | None | No | ✅ Complete |
| 6 | Queue Management | QueueScreen | /posts, /posts/queue, /posts/:id/* | None | No | ✅ Complete |
| 7 | Analytics | AnalyticsScreen | /analytics/*, /analytics/export/pdf | FileSystem, StorageAccessFramework | Insights only | ✅ Complete |
| 8 | Platform Connections | ConnectScreen | /social/accounts, /social/facebook/*, /social/*/connect | LinkedIn, Facebook, Instagram, X OAuth | No | ⚠️ Partial |
| 9 | Automation Center | AutomationScreen | /preferences, /social/accounts | None | Configures AI | ✅ Complete |
| 10 | Settings | SettingsScreen | /preferences, /auth/link | Google, GitHub OAuth | No | ⚠️ Partial |
| 11 | More Navigation | MoreScreen | None (AuthContext) | None | No | ✅ Complete |
| 12 | Navigation System | AppNavigator, MobileDrawer | /user/limits | None | No | ✅ Complete |
| 13 | AI Pipeline | ComposerParity, Dashboard, Automation | /ai/* | Backend LLM | Core | ✅ Complete |
| 14 | Media Handling | ComposerParityScreen | /media/upload | ImagePicker, DocumentPicker | No | ✅ Complete |
| 15 | LinkedIn Reauth | ComposerParity, Connect | Error interceptor, /social/linkedin/connect | LinkedIn OAuth | No | ✅ Complete |
| 16 | Quota Tracking | MobileDrawer | /user/limits | None | Tracks AI calls | ✅ Complete |
| 17 | PDF Export | AnalyticsScreen | /analytics/export/pdf | FileSystem, StorageAccessFramework | Includes insights | ✅ Complete |
| 18 | Token Storage | AuthContext | None | SecureStore, AsyncStorage | No | ✅ Complete |

---

## D. External Integrations Detail

### 1. Google OAuth 2.0
- **Purpose:** User authentication & account linking
- **Flow:** PKCE (Proof Key for Code Exchange) via expo-auth-session
- **Configuration:** `EXPO_PUBLIC_GOOGLE_CLIENT_ID` in .env
- **Scopes:** `openid profile email`
- **Mobile Role:** Opens browser, captures auth code, sends to backend for token exchange
- **Security:** Client secret never on mobile; backend performs token exchange

### 2. GitHub OAuth 2.0
- **Purpose:** User authentication & account linking
- **Flow:** PKCE via expo-auth-session
- **Configuration:** `EXPO_PUBLIC_GITHUB_CLIENT_ID` in .env
- **Scopes:** `read:user user:email`
- **Mobile Role:** Same as Google - code capture only

### 3. LinkedIn API (Backend-Mediated)
- **Purpose:** Publish posts (text, article, image, video, document)
- **Endpoints Used:** 
  - `/social/linkedin/post/text`
  - `/social/linkedin/post/article`
  - `/social/linkedin/post/image`
  - `/social/linkedin/post/video`
  - `/social/linkedin/post/document`
- **Auth:** Backend stores OAuth tokens; mobile sends content only
- **Reauth Handling:** `LINKEDIN_REAUTH_REQUIRED` error code triggers reconnect flow
- **Formats:** All 5 composer formats supported

### 4. Facebook/Meta Graph API (Backend-Mediated)
- **Purpose:** Publish posts (text, image, video), Page insights
- **Endpoints Used:**
  - `/social/facebook/post/text`
  - `/social/facebook/post/image`
  - `/social/facebook/post/video`
  - `/social/facebook/pages` (page listing)
  - `/social/facebook/sync-pages` (page sync)
  - `/analytics/facebook` (page insights)
- **Permissions:** `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`
- **Page Management:** User can sync and select target pages

### 5. Instagram API (Configured, Backend-Dependent)
- **Purpose:** Visual content publishing
- **Status:** UI present in ConnectScreen, backend endpoints unverified
- **Auth:** Would use backend-mediated OAuth like Facebook

### 6. X/Twitter API (Configured, Backend-Dependent)
- **Purpose:** Short-form content & threads
- **Status:** UI present in ConnectScreen, backend endpoints unverified
- **Auth:** Would use backend-mediated OAuth

### 7. AI/LLM Backend Service
- **Purpose:** All content intelligence
- **Endpoints:**
  - `/ai/suggest-topics` - Ideation
  - `/ai/generate` - Content creation
  - `/ai/refine` - Editing
  - `/ai/moderate` - Safety
  - `/ai/batch` - Bulk generation
- **Configuration:** AutomationScreen preferences passed to backend
- **Provider:** Unspecified (backend-managed)

### 8. Expo/React Native System Services
- **expo-auth-session:** OAuth PKCE flow management
- **expo-web-browser:** Secure browser tabs for OAuth
- **expo-image-picker:** Gallery access for images/videos
- **expo-document-picker:** PDF document selection
- **expo-file-system:** PDF download & storage
- **expo-secure-store:** Encrypted token storage
- **@react-native-async-storage/async-storage:** Fallback persistence
- **@react-native-community/datetimepicker:** Native date/time pickers

---

## E. Application Modules

### 1. Navigation Module (`src/navigation/`)
| File | Purpose |
|------|---------|
| `AppNavigator.tsx` | Root stack + bottom tabs + drawer composition; deep linking for ComposerFull, Analytics, Calendar, Queue, Settings, Connect, Automation |
| `MobileDrawer.tsx` | Slide-out drawer with sections (Insights, Content, Automation), user profile, quota display, logout |

**Navigation Structure:**
```
Stack Navigator
├── MainTabs (Drawer wrapping Bottom Tabs)
│   ├── Dashboard (Home tab)
│   ├── Composer (Content Composer tab)
│   ├── Connect (Connected tab)
│   └── Settings (Settings tab)
├── Analytics (Stack screen)
├── Calendar (Stack screen)
├── Queue (Stack screen)
├── Settings (Stack screen - also in tabs)
├── Connect (Stack screen - also in tabs)
├── Automation (Stack screen)
└── ComposerFull (Stack screen - full composer)
```

### 2. Authentication Module (`src/context/`)
| File | Purpose |
|------|---------|
| `AuthContext.tsx` | Global auth state, login/register/OAuth, token persistence (SecureStore+AsyncStorage), session restore, 401 interceptor handling, account linking |

**Key Functions:** `login`, `register`, `loginWithGoogle`, `loginWithGitHub`, `linkAccount`, `logout`, `refreshUser`, `persistSession`, `clearSession`, `restoreSession`

### 3. API Client Module (`src/lib/`)
| File | Purpose |
|------|---------|
| `api.ts` | Axios instance with BASE_API_URL, request interceptor (JWT), response interceptor (401 handling with social reauth exclusion), authApi methods |
| `oauth.ts` | PKCE OAuth flow for Google/GitHub; state validation; expo-auth-session integration |

**API Base URL:** `https://mobile-backend-omega.vercel.app/api` (configurable via `EXPO_PUBLIC_API_URL`)

### 4. Screens Module (`src/screens/`)
| Screen | Purpose | Key Features |
|--------|---------|--------------|
| `DashboardScreen` | Workspace overview | Metrics, recent posts, quick actions, AI batch trigger |
| `ComposerParityScreen` | Full content composer | 4-step wizard, AI studio, 5 formats, media, scheduling, multi-platform publish |
| `ComposerScreen` | Legacy simple composer | Basic draft + AI generate |
| `CalendarScreen` | Monthly content calendar | Month nav, event dots, day detail |
| `QueueScreen` | Post management | Status/format filters, approve/reject/publish/retry/delete |
| `AnalyticsScreen` | Performance analytics | Period tabs, platform tabs, charts, AI insights, PDF export |
| `ConnectScreen` | Platform connections | OAuth connect/disconnect, Facebook page sync |
| `AutomationScreen` | Automation config | 3 modes, triggers, AI preferences, platform/account targeting |
| `SettingsScreen` | User settings | OAuth linking, automation toggles, webhook, logout |
| `MoreScreen` | Secondary navigation | Quick links to Queue, Connect, Automation, Settings |
| `LoginScreen` | Email/password + OAuth sign in | Validation, OAuth buttons, forgot password placeholder |
| `RegisterScreen` | Account creation | Name/email/password validation, OAuth registration |

### 5. Components Module (`src/components/`)
| Component | Purpose |
|-----------|---------|
| `Screen.tsx` | Base scrollable screen with title/subtitle/refresh |
| `FormField.tsx` | Labeled input wrapper (used in auth screens) |
| `OAuthButton.tsx` | Styled Google/GitHub OAuth buttons with loading state |

### 6. Theme Module (`src/theme.ts`)
- **Colors:** primary, primarySoft, background, surface, text, muted, border, success, danger, warning
- **Styles:** screen, content, card, title, heading, body, muted, input, button, secondaryButton

### 7. Types Module (`src/types.ts`)
- **User:** id, name, email, image, providers[]
- **AuthProvider:** 'email' | 'google' | 'github'
- **RootStackParamList:** All stack routes
- **AppTabParamList:** Bottom tab routes (with Connect reconnect param)

---

## F. Missing / Incomplete Features

### 1. Instagram Publishing (Backend Dependency)
- **Status:** ⚠️ **UI Complete / Backend Unverified**
- **Location:** `ConnectScreen.tsx` (platform card present), `ComposerParityScreen.tsx` (platform selection includes 'instagram')
- **Missing:** Backend endpoints `/social/instagram/post/*`, Instagram OAuth flow in backend
- **Impact:** Instagram appears in UI but publishing will fail

### 2. X/Twitter Publishing (Backend Dependency)
- **Status:** ⚠️ **UI Complete / Backend Unverified**
- **Location:** `ConnectScreen.tsx` (platform card present), `ComposerParityScreen.tsx` (platform selection includes 'x')
- **Missing:** Backend endpoints `/social/x/post/*`, Twitter OAuth flow in backend
- **Impact:** X appears in UI but publishing will fail

### 3. Settings - OAuth Account Linking Implementation
- **Status:** ⚠️ **Partial - Placeholder Only**
- **Location:** `SettingsScreen.tsx` lines 38-48
- **Current:** `handleLink()` shows Alert placeholder instead of opening OAuth flow
- **Missing:** Actual OAuth initiation (similar to `loginWithGoogle`/`loginWithGitHub` in AuthContext)
- **Fix:** Import `startOAuthFlow` from `../lib/oauth`, call authApi.linkAccount with result

### 4. Forgot Password Flow
- **Status:** ❌ **Missing**
- **Location:** `LoginScreen.tsx` line 124
- **Current:** Alert placeholder "Password reset is not yet implemented"
- **Missing:** `/auth/forgot-password`, `/auth/reset-password` endpoints, reset flow screens

### 5. Push Notifications
- **Status:** ❌ **Missing**
- **References:** `SettingsScreen` has `emailNotifications` toggle but no push infrastructure
- **Missing:** Expo Push Notifications setup, notification permissions, backend integration

### 6. Offline Support / Queue Persistence
- **Status:** ❌ **Missing**
- **Current:** All API calls require network; no offline queue for posts
- **Missing:** Local post draft persistence, background sync on reconnect

### 7. Team/Workspace Collaboration
- **Status:** ❌ **Missing**
- **Current:** Single-user model only
- **Missing:** Workspace invitation, role-based access, shared content calendar

### 8. Content Templates / Saved Replies
- **Status:** ❌ **Missing**
- **Current:** No template system in Composer
- **Missing:** Template CRUD, insertion in composer, template sharing

### 9. Advanced Analytics (Competitor Tracking, Hashtag Performance)
- **Status:** ❌ **Missing**
- **Current:** Basic post metrics only
- **Missing:** Competitor benchmarks, hashtag analytics, best time to post, audience demographics

### 10. Image/Video Editor
- **Status:** ❌ **Missing**
- **Current:** Media picker only, no editing
- **Missing:** Crop, filters, text overlay, branding watermark

### 11. Multi-language / i18n
- **Status:** ❌ **Missing**
- **Current:** English only, hardcoded strings
- **Missing:** react-i18next or expo-localization integration

### 12. Dark Mode Support
- **Status:** ❌ **Missing**
- **Current:** Light theme only in `theme.ts`
- **Missing:** Color scheme detection, dark theme variant, theme toggle in Settings

### 13. Accessibility Enhancements
- **Status:** ⚠️ **Partial**
- **Current:** Basic accessibilityLabel on some pressables
- **Missing:** Screen reader testing, contrast ratios, font scaling support, haptic feedback

### 14. Deep Linking / Universal Links
- **Status:** ⚠️ **Partial**
- **Current:** OAuth redirect URI configured (`cortexai://auth/callback`), navigation params for Connect reconnect
- **Missing:** Full universal link handling, share extension, app links verification

### 15. Biometric Authentication
- **Status:** ❌ **Missing**
- **Current:** No biometric lock for app access
- **Missing:** expo-local-authentication integration, secure enclave token storage

---

## Summary Statistics

| Metric | Count |
|--------|-------|
| Total Features Documented | 18 |
| ✅ Complete Features | 13 |
| ⚠️ Partial/Backend-Dependent | 4 |
| ❌ Missing/Not Implemented | 15 (from missing features list) |
| Screens | 13 |
| Navigation Routes | 11 (4 tabs + 7 stack) |
| Backend API Endpoints Used | 30+ |
| External Service Integrations | 8 |
| AI/LLM Integration Points | 5 endpoints |

---

**Report Generated:** 2026-11-30  
**Analyzed Codebase:** `G:\G_DATA\TheFYP\desktop fyp\TheFYP\mobile\src`  
**Expo SDK:** 57 | **React Native:** 0.86.3 | **TypeScript:** 6.0