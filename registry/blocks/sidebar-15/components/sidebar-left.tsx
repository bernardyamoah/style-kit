// shadcn/ui's sidebar-15 block (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-blocks.mjs.
"use client"

import * as React from "react"

import { NavFavorites } from "./nav-favorites"
import { NavMain } from "./nav-main"
import { NavSecondary } from "./nav-secondary"
import { NavWorkspaces } from "./nav-workspaces"
import { TeamSwitcher } from "./team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { AudioLinesIcon, BlocksIcon, CalendarIcon, HouseIcon, InboxIcon, MessageCircleQuestionIcon, SearchIcon, Settings2Icon, SparklesIcon, TerminalIcon, Trash2Icon } from "lucide-react"

// This is sample data.
const data = {
  teams: [
    {
      name: "Acme Inc",
      logo: (
        <TerminalIcon />
      ),
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: (
        <AudioLinesIcon />
      ),
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: (
        <TerminalIcon />
      ),
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Search",
      url: "#",
      icon: (
        <SearchIcon />
      ),
    },
    {
      title: "Ask AI",
      url: "#",
      icon: (
        <SparklesIcon />
      ),
    },
    {
      title: "Home",
      url: "#",
      icon: (
        <HouseIcon />
      ),
      isActive: true,
    },
    {
      title: "Inbox",
      url: "#",
      icon: (
        <InboxIcon />
      ),
      badge: "10",
    },
  ],
  navSecondary: [
    {
      title: "Calendar",
      url: "#",
      icon: (
        <CalendarIcon />
      ),
    },
    {
      title: "Settings",
      url: "#",
      icon: (
        <Settings2Icon />
      ),
    },
    {
      title: "Templates",
      url: "#",
      icon: (
        <BlocksIcon />
      ),
    },
    {
      title: "Trash",
      url: "#",
      icon: (
        <Trash2Icon />
      ),
    },
    {
      title: "Help",
      url: "#",
      icon: (
        <MessageCircleQuestionIcon />
      ),
    },
  ],
  favorites: [
    {
      name: "Project Management & Task Tracking",
      url: "#",
    },
    {
      name: "Family Recipe Collection & Meal Planning",
      url: "#",
    },
    {
      name: "Fitness Tracker & Workout Routines",
      url: "#",
    },
    {
      name: "Book Notes & Reading List",
      url: "#",
    },
    {
      name: "Sustainable Gardening Tips & Plant Care",
      url: "#",
    },
    {
      name: "Language Learning Progress & Resources",
      url: "#",
    },
    {
      name: "Home Renovation Ideas & Budget Tracker",
      url: "#",
    },
    {
      name: "Personal Finance & Investment Portfolio",
      url: "#",
    },
    {
      name: "Movie & TV Show Watchlist with Reviews",
      url: "#",
    },
    {
      name: "Daily Habit Tracker & Goal Setting",
      url: "#",
    },
  ],
  workspaces: [
    {
      name: "Personal Life Management",
      pages: [
        {
          name: "Daily Journal & Reflection",
          url: "#",
        },
        {
          name: "Health & Wellness Tracker",
          url: "#",
        },
        {
          name: "Personal Growth & Learning Goals",
          url: "#",
        },
      ],
    },
    {
      name: "Professional Development",
      pages: [
        {
          name: "Career Objectives & Milestones",
          url: "#",
        },
        {
          name: "Skill Acquisition & Training Log",
          url: "#",
        },
        {
          name: "Networking Contacts & Events",
          url: "#",
        },
      ],
    },
    {
      name: "Creative Projects",
      pages: [
        {
          name: "Writing Ideas & Story Outlines",
          url: "#",
        },
        {
          name: "Art & Design Portfolio",
          url: "#",
        },
        {
          name: "Music Composition & Practice Log",
          url: "#",
        },
      ],
    },
    {
      name: "Home Management",
      pages: [
        {
          name: "Household Budget & Expense Tracking",
          url: "#",
        },
        {
          name: "Home Maintenance Schedule & Tasks",
          url: "#",
        },
        {
          name: "Family Calendar & Event Planning",
          url: "#",
        },
      ],
    },
    {
      name: "Travel & Adventure",
      pages: [
        {
          name: "Trip Planning & Itineraries",
          url: "#",
        },
        {
          name: "Travel Bucket List & Inspiration",
          url: "#",
        },
        {
          name: "Travel Journal & Photo Gallery",
          url: "#",
        },
      ],
    },
  ],
}

export function SidebarLeft({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar className="border-r-0" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
        <NavMain items={data.navMain} />
      </SidebarHeader>
      <SidebarContent>
        <NavFavorites favorites={data.favorites} />
        <NavWorkspaces workspaces={data.workspaces} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
