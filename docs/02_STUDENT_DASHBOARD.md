# Phase 2: Student Dashboard – Complete Documentation

This document describes the **Student Dashboard** end-to-end: routes, layout, each major screen, the frontend files involved, the GraphQL operations used, and the backend resolvers/models behind them. Use it as the high-level map of the student area, then open the deep module docs under `docs/modules/student-dashboard/` for file-by-file detail.

---

## 1. Purpose and entry point

- **Purpose:** The Student Dashboard is the student’s main workspace for discovering instructors, booking lessons, completing payments, tracking booked lessons, managing profile data, viewing payment history, tracking lesson progress, leaving reviews, and chatting with instructors.
- **Entry:** User signs in with an account that has `role: "Student"`. After sign-in, the app redirects into the student dashboard routes.
- **Protection:** All `/student-dashboard/*` routes are wrapped in `StudentPrivateRoute`, which ensures the user is authenticated and has the student role.

---

## 2. Layout and routing

### 2.1 How the student area is mounted

- **Route definition:** `apps/web/src/routes/index.tsx`
  - Base path: `/student-dashboard`
  - Wrapper element: `StudentRoutes`
- **Route wrapper:** `apps/web/src/routes/StudentRoutes.tsx`
  - Applies student-only route protection and layout composition.
- **Layout:** `apps/web/src/layouts/StudentLayout.tsx`
  - Renders sidebar, top navigation, and the active student page.
  - Integrates booking/chat badge behavior through shared hooks and Redux/socket state.
- **Shared shell pieces:**
  - `apps/web/src/components/common/SideBar.tsx`
  - `apps/web/src/components/common/DashNavBar.tsx`
  - `apps/web/src/utils/useBookingNotification.ts`
  - `apps/web/src/hooks/useSockets.ts`
  - `apps/web/src/utils/socket.ts`
  - `apps/web/src/store/slices/chatSlice.ts`

### 2.2 Student routes

| Screen | Path |
|---|---|
| Overview | `/student-dashboard/overview` |
| Settings | `/student-dashboard/settings` |
| Edit profile | `/student-dashboard/settings/edit-profile` |
| Booked lessons | `/student-dashboard/book` |
| Search instructors | `/student-dashboard/search` |
| Instructor detail | `/student-dashboard/search/instructors/:id` |
| Booking details | `/student-dashboard/booking-details` |
| Complete payment | `/student-dashboard/complete-payment` |
| Help & support | `/student-dashboard/help-support` |
| Payment history | `/student-dashboard/payment-history` |
| Progress tracking | `/student-dashboard/reviews` |
| Feedback & rating | `/student-dashboard/Feedback` |
| Review form | `/student-dashboard/review-form` |
| Review display | `/student-dashboard/review-display` |
| All booking slots | `/student-dashboard/allBookingSlots` |
| Chat | `/student-dashboard/chat` |

---

## 3. Screen-by-screen breakdown

Each section below lists the **route**, **main frontend files**, **what the screen does**, **GraphQL operations**, and **backend modules** involved.

---

### 3.1 Overview

- **Route:** `/student-dashboard/overview`
- **Primary page:** `apps/web/src/pages/private/student-dashboard/studentOverview.tsx`
- **What it does:** Shows top-level student stats, a lesson list/history block, and notes/feedback from instructors. Provides a CTA to search for instructors.
- **Frontend files:**
  - `apps/web/src/pages/private/student-dashboard/studentOverview.tsx`
  - `apps/web/src/components/student/student-dashboard/LoadingCard.tsx`
  - `apps/web/src/components/student/student-dashboard/CircularProgressDashboard.tsx`
  - `apps/web/src/components/student/student-dashboard/FeedBackModal.tsx`
- **Frontend GraphQL:**
  - `GET_STUDENT_DASHBOARD_STATS`
  - `GET_STUDENT_LESSONS`
  - `GET_STUDENT_FEEDBACKS`
  - File: `apps/web/src/graphql/queries/StudentDashboard.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/studentDashboard.js`
  - Resolvers: `apps/api/src/graphql/resolvers/studentDashboard.resolver.js`
  - Models: `apps/api/src/models/studentBooking.model.js`, `apps/api/src/models/User.js`, `apps/api/src/models/LessonFeedBack.js`
- **Deep doc:** `docs/modules/student-dashboard/overview-analytics.md`

---

### 3.2 Search Instructors

- **Routes:** `/student-dashboard/search`, `/student-dashboard/search/instructors/:id`
- **Primary pages/components:**
  - `apps/web/src/pages/private/student-dashboard/searchInstructor.tsx`
  - `apps/web/src/components/professional-instructors/InstructorInfo.tsx`
  - `apps/web/src/pages/public/OurInstructor.tsx`
  - `apps/web/src/components/instructor/PostSummary.tsx`
- **What it does:** Lets the student browse/filter instructors, see location/map context, open a specific instructor, inspect availability/packages/reviews, and start booking.
- **Frontend files:**
  - `apps/web/src/components/FilterPopover.tsx`
  - `apps/web/src/components/AddressSearch.tsx`
  - `apps/web/src/components/instructor/Availability.tsx`
  - `apps/web/src/components/instructor/Summary.tsx`
  - `apps/web/src/components/instructor/BulkPackageCard.tsx`
  - `apps/web/src/components/student/InstructorReviews.tsx`
- **Frontend GraphQL:**
  - Instructor public/discovery queries from `apps/web/src/graphql/mutations/instructorPublic.ts`
  - Review queries from `apps/web/src/graphql/queries/ReviewQueries.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/instructorPublic.typeDefs.js`, `apps/api/src/graphql/typeDefs/ReviewTypes.js`
  - Resolvers: `apps/api/src/graphql/resolvers/instructorPublic.resolver.js`, `apps/api/src/graphql/resolvers/Review.resolver.js`
  - Models: `apps/api/src/models/User.js`, `apps/api/src/models/teacherTariff.model.js`, `apps/api/src/models/teacherAvailability.model.js`, `apps/api/src/models/Reviews.js`
- **Deep doc:** `docs/modules/student-dashboard/search-instructors.md`

---

### 3.3 Booked Lessons

- **Routes:** `/student-dashboard/book`, `/student-dashboard/booking-details`, `/student-dashboard/complete-payment`
- **Primary files:**
  - `apps/web/src/pages/private/student-dashboard/bookLesson.tsx`
  - `apps/web/src/pages/private/student-dashboard/bookingDetails.tsx`
  - `apps/web/src/pages/private/student-dashboard/CompletePaymentPage.tsx`
  - `apps/web/src/components/BookingList.tsx`
- **What it does:** Shows booked lessons with tab-based filtering, abandoned checkout recovery, later payment/T-48/3DS completion, booking details, cancellation, and refund request actions.
- **Frontend GraphQL:**
  - `GET_STUDENT_BOOKINGS`
  - `CREATE_BOOKING_CHECKOUT_SESSION`
  - `CREATE_CHECKOUT_SESSION_FOR_PENDING_BOOKING`
  - `COMPLETE_BOOKING_FROM_CHECKOUT`
  - `COMPLETE_DEFERRED_BOOKING_FROM_CHECKOUT`
  - `COMPLETE_BOOKING_AFTER_PAYMENT`
  - `GET_T48_CLIENT_SECRET`
  - `COMPLETE_T48_SLOT_PAYMENT`
  - `CANCEL_BOOKING`
  - `REQUEST_REFUND`
  - Files:
    - `apps/web/src/graphql/mutations/studentBooking.ts`
    - `apps/web/src/graphql/mutations/refundRequest.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/studentBooking.typeDefs.js`, `apps/api/src/graphql/typeDefs/refundRequest.typeDefs.js`
  - Resolvers: `apps/api/src/graphql/resolvers/studentBooking.resolver.js`, `apps/api/src/graphql/resolvers/refundRequest.resolver.js`
  - Services/jobs/routes:
    - `apps/api/src/services/stripeService.js`
    - `apps/api/src/services/transactionService.js`
    - `apps/api/src/jobs/pendingBookingCleanupJob.js`
    - `apps/api/src/jobs/t48ChargeJob.js`
    - `apps/api/src/jobs/payoutJob.js`
    - `apps/api/src/routes/stripeWebhook.routes.js`
- **Deep doc:** `docs/modules/student-dashboard/booked-lessons.md`

---

### 3.4 Profile Setting

- **Routes:** `/student-dashboard/settings`, `/student-dashboard/settings/edit-profile`
- **Primary files:**
  - `apps/web/src/pages/private/student-dashboard/profileSetting.tsx`
  - `apps/web/src/pages/private/student-dashboard/EditStudentProfile.tsx`
- **What it does:** Shows student profile info, profile image, language/address/personal details, and supports profile editing with upload/address suggestion flows.
- **Frontend GraphQL:**
  - `GET_STUDENT_PROFILE`
  - `UPDATE_STUDENT_PROFILE`
  - File: `apps/web/src/graphql/mutations/studentProfile.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs.js`, `apps/api/src/graphql/typeDefs/student.typeDefs.js`
  - Resolvers: `apps/api/src/graphql/resolvers.js`, `apps/api/src/graphql/resolvers/student.resolver.js`
  - Validation: `apps/api/src/schemas/validation.js`
  - Model: `apps/api/src/models/User.js`
- **Deep doc:** `docs/modules/student-dashboard/profile-setting.md`

---

### 3.5 Help & Support

- **Route:** `/student-dashboard/help-support`
- **Primary page:** `apps/web/src/pages/private/teacher-dashboard/HelpSupportPage.tsx` (shared with teacher-side support UI)
- **What it does:** Shows FAQs and a contact form for support inquiries.
- **Frontend files:**
  - `apps/web/src/components/instructor/help-support/TabPanel.tsx`
  - `apps/web/src/components/instructor/help-support/FaqList.tsx`
  - `apps/web/src/components/instructor/help-support/ContactSection.tsx`
  - `apps/web/src/components/instructor/help-support/ContactForm.tsx`
  - `apps/web/src/hooks/useFaqs.ts`
- **Frontend GraphQL:**
  - `GET_ALL_FAQS` from `apps/web/src/graphql/queries/Faqs.ts`
  - `SEND_CONTACT_EMAIL` from `apps/web/src/graphql/mutations/AdminContact.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/faq.typeDefs.js`, `apps/api/src/graphql/typeDefs/AdminContactTypes.js`
  - Resolvers: `apps/api/src/graphql/resolvers/Faqs.resolver.js`, `apps/api/src/graphql/resolvers/ContactDetail.resolver.js`
  - Models/services: `faq.model`, `AdminContact`, FAQ/contact service files
- **Deep doc:** `docs/modules/student-dashboard/help-support.md`

---

### 3.6 Payment History

- **Route:** `/student-dashboard/payment-history`
- **Primary page:** `apps/web/src/pages/private/student-dashboard/StudentPaymentHistoryPage.tsx`
- **What it does:** Shows payment/refund ledger rows, summary cards, tab filters, pagination, and transaction details.
- **Frontend GraphQL:**
  - `GET_STUDENT_TRANSACTIONS`
  - `GET_STUDENT_TRANSACTIONS_COUNT`
  - `GET_STUDENT_TRANSACTION_STATS`
  - File: `apps/web/src/graphql/queries/transactionQueries.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/transaction.typeDefs.js`, `apps/api/src/graphql/typeDefs/refundRequest.typeDefs.js`
  - Resolvers: `apps/api/src/graphql/resolvers/transaction.resolver.js`, `apps/api/src/graphql/resolvers/refundRequest.resolver.js`
  - Models: `transaction.model.js`, `refundRequest.model.js`, `studentBooking.model.js`
- **Deep doc:** `docs/modules/student-dashboard/payment-history.md`

---

### 3.7 Progress Tracking

- **Routes:** `/student-dashboard/reviews`, `/student-dashboard/allBookingSlots`
- **Primary page/component:** `apps/web/src/components/student/reviews/Dashboard.tsx`
- **What it does:** Shows completed/remaining lesson hours, days since last lesson, and a booking-slot table that connects to review/feedback actions.
- **Frontend files:**
  - `apps/web/src/components/student/reviews/StudentHourPercentage.tsx`
  - `apps/web/src/components/student/reviews/BookingSlotTable.tsx`
  - `apps/web/src/components/student/reviews/AllBookingSlotPage.tsx`
  - `apps/web/src/hooks/ReviewSystem.ts`
  - `apps/web/src/hooks/UseReview.ts`
  - `apps/web/src/hooks/UseStudentHourProgress.ts`
- **Frontend GraphQL:**
  - `GET_STUDENT_HOURS_PROGRESS`
  - `GET_ALL_STUDENT_BOOKING_SLOTS`
  - File: `apps/web/src/graphql/queries/ReviewQueries.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/student.typeDefs.js`, `apps/api/src/graphql/typeDefs/ReviewTypes.js`
  - Resolvers: `apps/api/src/graphql/resolvers/student.resolver.js`, `apps/api/src/graphql/resolvers/Review.resolver.js`, `apps/api/src/graphql/resolvers/studentDashboard.resolver.js`
  - Models: `User.js`, `studentBooking.model.js`, `Reviews.js`
- **Deep doc:** `docs/modules/student-dashboard/progress-tracking.md`

---

### 3.8 Feedback & Rating

- **Routes:** `/student-dashboard/Feedback`, `/student-dashboard/review-form`, `/student-dashboard/review-display`
- **Primary files:**
  - `apps/web/src/components/student/reviews/OnlyReviewsTab.tsx`
  - `apps/web/src/components/student/reviews/ReviewForm.tsx`
  - `apps/web/src/components/student/reviews/ReviewDisplay.tsx`
- **What it does:** Lets students leave ratings/reviews for instructors per lesson slot, view existing reviews, edit them, or delete them.
- **Frontend GraphQL:**
  - `GET_ALL_STUDENT_BOOKING_SLOTS`
  - `GET_REVIEW_BY_LESSON_SLOT`
  - `GET_STUDENT_REVIEWS`
  - `CREATE_REVIEW`
  - `UPDATE_REVIEW`
  - `DELETE_REVIEW`
  - File: `apps/web/src/graphql/queries/ReviewQueries.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/ReviewTypes.js`
  - Resolvers: `apps/api/src/graphql/resolvers/Review.resolver.js`
  - Models: `apps/api/src/models/Reviews.js`, `apps/api/src/models/studentBooking.model.js`, `apps/api/src/models/User.js`
- **Deep doc:** `docs/modules/student-dashboard/feedback-rating.md`

---

### 3.9 Messages / Chat

- **Route:** `/student-dashboard/chat`
- **Primary page:** `apps/web/src/pages/private/student-dashboard/chat/index.tsx`
- **What it does:** Lets students message instructors with message history, real-time updates, unread handling, typing behavior, and shared chat UI.
- **Frontend files:**
  - `apps/web/src/components/Chat/ChatList.tsx`
  - `apps/web/src/components/Chat/ChatWindow.tsx`
  - `apps/web/src/components/Chat/MessageItem.tsx`
  - `apps/web/src/store/slices/chatSlice.ts`
  - `apps/web/src/utils/socket.ts`
- **Frontend GraphQL:**
  - `GET_MESSAGES`
  - `SEND_MESSAGE`
  - `NEW_MESSAGE_SUBSCRIPTION`
  - File: `apps/web/src/graphql/queries/Chat.ts`
- **Backend:**
  - TypeDefs: `apps/api/src/graphql/typeDefs/chat.typeDefs.js`
  - Resolvers: `apps/api/src/graphql/resolvers/chat.resolvers.js`
  - Real-time transport: `apps/api/src/socket/index.js`
  - Models: `Message.js`, `Conversation.js`, booking-derived instructor relationship data
- **Deep doc:** `docs/modules/student-dashboard/messages-chat.md`

---

## 4. Shared backend modules used across the student dashboard

These backend modules are reused by multiple student pages:

| Backend file | Why it matters |
|---|---|
| `apps/api/src/graphql/resolvers/studentBooking.resolver.js` | Central booking/payment/cancel/T-48 logic |
| `apps/api/src/graphql/resolvers/transaction.resolver.js` | Student payment history and transaction stats |
| `apps/api/src/graphql/resolvers/refundRequest.resolver.js` | Refund request creation and approval/rejection rules |
| `apps/api/src/services/stripeService.js` | Checkout, PaymentIntent, refunds, transfers, payouts, commission split |
| `apps/api/src/jobs/t48ChargeJob.js` | Deferred booking charge job |
| `apps/api/src/routes/stripeWebhook.routes.js` | Stripe event completion and later-payment transitions |
| `apps/api/src/models/studentBooking.model.js` | Main booking record used almost everywhere on the student side |
| `apps/api/src/models/User.js` | Student/instructor profile data, hour tracking, payment-related fields |

---

## 5. Deep module docs

If you need file-by-file detail for one student feature, open the deep docs:

- `docs/modules/student-dashboard/README.md`
- `docs/modules/student-dashboard/overview-analytics.md`
- `docs/modules/student-dashboard/search-instructors.md`
- `docs/modules/student-dashboard/booked-lessons.md`
- `docs/modules/student-dashboard/profile-setting.md`
- `docs/modules/student-dashboard/help-support.md`
- `docs/modules/student-dashboard/payment-history.md`
- `docs/modules/student-dashboard/progress-tracking.md`
- `docs/modules/student-dashboard/feedback-rating.md`
- `docs/modules/student-dashboard/messages-chat.md`

---

## 6. Quick developer notes

- The student dashboard mixes route-based screens with shared component systems reused by teacher/public flows; when changing those shared files, check other dashboards too.
- Booking and payment logic is the most business-rule-heavy area; when debugging student issues, start with `studentBooking.resolver.js`, `refundRequest.resolver.js`, Stripe services/jobs, and the student booking/payment UI.
- Progress tracking and feedback/rating are related but not identical:
  - progress tracking = lesson hour/status visibility
  - feedback/rating = student reviews for instructors
- The top-level student phase doc is the high-level map; the deep module docs are the detailed implementation reference.
