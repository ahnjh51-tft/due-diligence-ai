import { 
  LayoutDashboard, 
  Database,
  DollarSign, 
  TrendingUp, 
  Target, 
  PieChart,
  MessageSquare,
  ClipboardList,
  Brain,
  Flame,
  FolderArchive,
  Settings,
  Building2
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const menuItems = [
  { 
    title: "Dashboard", 
    url: "/", 
    icon: LayoutDashboard,
    exact: true 
  },
  { 
    title: "Data Management", 
    url: "/data-management", 
    icon: Database 
  },
  { 
    title: "Valuation", 
    url: "/valuation", 
    icon: DollarSign 
  },
  { 
    title: "Financials", 
    url: "/financials", 
    icon: TrendingUp 
  },
  { 
    title: "KPIs", 
    url: "/kpis", 
    icon: Target 
  },
  { 
    title: "Segments", 
    url: "/segments", 
    icon: PieChart 
  },
];

const aiItems = [
  { 
    title: "Q&A Assistant", 
    url: "/qa-assistant", 
    icon: MessageSquare 
  },
  { 
    title: "Auditor Questions", 
    url: "/auditor-questions", 
    icon: ClipboardList 
  },
  { 
    title: "AI Advisor", 
    url: "/ai-advisor", 
    icon: Brain 
  },
  { 
    title: "Risk Assessment", 
    url: "/risk-assessment", 
    icon: Flame 
  },
  { 
    title: "Competitor Intelligence", 
    url: "/competitor-intelligence", 
    icon: Building2 
  },
];

const systemItems = [
  { 
    title: "Data Export", 
    url: "/data-export", 
    icon: FolderArchive 
  },
  { 
    title: "Settings", 
    url: "/settings", 
    icon: Settings 
  },
];

export function AppSidebar() {
  const location = useLocation();

  const isActive = (url: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === url;
    }
    return location.pathname === url || location.pathname.startsWith(url + "/");
  };

  return (
    <Sidebar className="border-r">
      <SidebarContent>
        {/* Core Features */}
        <SidebarGroup>
          <SidebarGroupLabel>Core Features</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url, item.exact)}>
                    <NavLink to={item.url} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* AI Features */}
        <SidebarGroup>
          <SidebarGroupLabel>AI Features</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {aiItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* System */}
        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
