import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Layout from "@/components/layout/Layout";
import Home from "@/pages/Home";
import AboutPage from "@/pages/AboutPage";
import ServicesPage from "@/pages/ServicesPage";
import MembershipPage from "@/pages/MembershipPage";
import ClassesPage from "@/pages/ClassesPage";
import TrainersPage from "@/pages/TrainersPage";
import SuccessPage from "@/pages/SuccessPage";
import FAQPage from "@/pages/FAQPage";
import ContactPage from "@/pages/ContactPage";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";

function PublicRoute({ children }) {
  return <Layout>{children}</Layout>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
        <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
        <Route path="/services" element={<PublicRoute><ServicesPage /></PublicRoute>} />
        <Route path="/membership" element={<PublicRoute><MembershipPage /></PublicRoute>} />
        <Route path="/classes" element={<PublicRoute><ClassesPage /></PublicRoute>} />
        <Route path="/trainers" element={<PublicRoute><TrainersPage /></PublicRoute>} />
        <Route path="/success" element={<PublicRoute><SuccessPage /></PublicRoute>} />
        <Route path="/faq" element={<PublicRoute><FAQPage /></PublicRoute>} />
        <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="*" element={<PublicRoute><Home /></PublicRoute>} />
      </Routes>
      <Toaster theme="dark" position="bottom-center" />
    </BrowserRouter>
  );
}

export default App;
