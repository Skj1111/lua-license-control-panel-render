import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "@/components/DashboardLayout";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ButtonEffectControl from "@/components/ButtonEffectControl";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import SuperOwnerOverview from "@/pages/SuperOwnerOverview";
import SystemControl from "@/pages/SystemControl";
import AnnouncementControl from "@/pages/AnnouncementControl";
import AllPanelKeys from "@/pages/AllPanelKeys";
import DeviceBindings from "@/pages/DeviceBindings";

function Router() {
  return <Switch><Route path="/super-owner"><DashboardLayout><SuperOwnerOverview /></DashboardLayout></Route><Route path="/system-control"><DashboardLayout><SystemControl /></DashboardLayout></Route><Route path="/announcement-control"><DashboardLayout><AnnouncementControl /></DashboardLayout></Route><Route path="/keys"><DashboardLayout><AllPanelKeys /></DashboardLayout></Route><Route path="/devices"><DashboardLayout><DeviceBindings /></DashboardLayout></Route><Route path="/"><DashboardLayout><Home /></DashboardLayout></Route><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="dark"><TooltipProvider><Toaster /><Router /><ButtonEffectControl /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
