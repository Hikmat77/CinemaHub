import "@fontsource-variable/noto-sans";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { CityProvider } from "./city";
import AdminLayout from "./components/AdminLayout";
import Footer from "./components/Footer";
import Header from "./components/Header";
import "./index.css";
import AdminUserPage from "./pages/AdminUserPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import BarOrdersPage from "./pages/BarOrdersPage";
import BarSalePage from "./pages/BarSalePage";
import BarPage from "./pages/BarPage";
import BarmanPage from "./pages/BarmanPage";
import BookingsPage from "./pages/BookingsPage";
import CashierPage from "./pages/CashierPage";
import ControllerPage from "./pages/ControllerPage";
import AdminCinemasPage from "./pages/AdminCinemasPage";
import AdminGenresPage from "./pages/AdminGenresPage";
import AdminHallPage from "./pages/AdminHallPage";
import AdminHallsPage from "./pages/AdminHallsPage";
import AdminMoviePage from "./pages/AdminMoviePage";
import AdminMoviesPage from "./pages/AdminMoviesPage";
import AdminProductsPage from "./pages/AdminProductsPage";
import AdminJournalPage from "./pages/AdminJournalPage";
import AdminPaymentsPage from "./pages/AdminPaymentsPage";
import AdminPricesPage from "./pages/AdminPricesPage";
import AdminPromoCodesPage from "./pages/AdminPromoCodesPage";
import AdminReportsPage from "./pages/AdminReportsPage";
import AdminScreeningsPage from "./pages/AdminScreeningsPage";
import AdminShiftsPage from "./pages/AdminShiftsPage";
import AdminShowtimesPage from "./pages/AdminShowtimesPage";
import BonusesPage from "./pages/BonusesPage";
import DashboardPage from "./pages/DashboardPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HallPage from "./pages/HallPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import MarketPage from "./pages/MarketPage";
import MoviePage from "./pages/MoviePage";
import MoviesPage from "./pages/MoviesPage";
import NotificationsPage from "./pages/NotificationsPage";
import OrderPage from "./pages/OrderPage";
import PaymentPage from "./pages/PaymentPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import ReturnPage from "./pages/ReturnPage";
import RoomPage from "./pages/RoomPage";
import RoomsPage from "./pages/RoomsPage";
import SchedulePage from "./pages/SchedulePage";
import ScreeningsPage from "./pages/ScreeningsPage";
import SeatsPage from "./pages/SeatsPage";
import ShiftsPage from "./pages/ShiftsPage";
import SoonPage from "./pages/SoonPage";
import TicketPage from "./pages/TicketPage";
import TicketsPage from "./pages/TicketsPage";
import { UserProvider } from "./user";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <UserProvider>
      <CityProvider>
        <Header />
        <Routes>
          <Route index element={<HomePage />} />
          <Route path="movies" element={<MoviesPage />} />
          <Route path="movies/:id" element={<MoviePage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="rooms" element={<RoomsPage />} />
          <Route path="rooms/:code" element={<RoomPage />} />
          <Route path="screenings" element={<ScreeningsPage />} />
          <Route path="showtimes/:id" element={<SeatsPage />} />
          <Route path="showtimes/:id/3d" element={<HallPage />} />
          <Route path="showtimes/:id/order" element={<OrderPage />} />
          <Route path="bookings/:id/payment" element={<PaymentPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/bonuses" element={<BonusesPage />} />
          <Route path="market" element={<MarketPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="bar" element={<BarPage />} />
          <Route path="bar/orders" element={<BarOrdersPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:id" element={<TicketPage />} />
          <Route path="tickets/:id/sell" element={<TicketPage selling />} />
          <Route path="controller" element={<ControllerPage />} />
          <Route path="controller/shifts" element={<ControllerPage shifts />} />
          <Route path="barman" element={<AdminLayout place="bar" />}>
            <Route index element={<BarmanPage />} />
            <Route path="sale" element={<BarSalePage />} />
            <Route path="shifts" element={<ShiftsPage role="BarEmployee" home="/barman" />} />
            <Route path="*" element={<SoonPage />} />
          </Route>
          <Route path="cashier" element={<AdminLayout place="desk" />}>
            <Route index element={<CashierPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="return" element={<ReturnPage />} />
            <Route path="shifts" element={<ShiftsPage role="Cashier" home="/cashier" />} />
            <Route path="*" element={<SoonPage />} />
          </Route>
          <Route path="admin" element={<AdminLayout place="admin" />}>
            <Route index element={<DashboardPage />} />
            <Route path="movies" element={<AdminMoviesPage />} />
            <Route path="movies/genres" element={<AdminGenresPage />} />
            <Route path="movies/new" element={<AdminMoviePage />} />
            <Route path="movies/:id" element={<AdminMoviePage />} />
            <Route path="showtimes" element={<AdminShowtimesPage />} />
            <Route path="halls" element={<AdminHallsPage />} />
            <Route path="halls/new" element={<AdminHallPage />} />
            <Route path="halls/:id" element={<AdminHallPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="shifts" element={<AdminShiftsPage />} />
            <Route path="cinemas" element={<AdminCinemasPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="screenings" element={<AdminScreeningsPage />} />
            <Route path="prices" element={<AdminPricesPage />} />
            <Route path="prices/promocodes" element={<AdminPromoCodesPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="journal" element={<AdminJournalPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="users/new" element={<AdminUserPage />} />
            <Route path="users/:id" element={<AdminUserPage />} />
            <Route path="*" element={<SoonPage />} />
          </Route>
          <Route path="*" element={<SoonPage />} />
        </Routes>
        <Footer />
      </CityProvider>
    </UserProvider>
  </BrowserRouter>,
);
