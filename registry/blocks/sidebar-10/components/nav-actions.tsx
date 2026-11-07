// shadcn/ui's sidebar-10 block (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-blocks.mjs.
"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { ArrowDownIcon, ArrowUpIcon, BellIcon, ChartLineIcon, CopyIcon, CornerUpLeftIcon, CornerUpRightIcon, EllipsisIcon, FileTextIcon, GalleryVerticalEndIcon, LinkIcon, Settings2Icon, StarIcon, Trash2Icon, TrashIcon } from "lucide-react"

const data = [
  [
    {
      label: "Customize Page",
      icon: (
        <Settings2Icon />
      ),
    },
    {
      label: "Turn into wiki",
      icon: (
        <FileTextIcon />
      ),
    },
  ],
  [
    {
      label: "Copy Link",
      icon: (
        <LinkIcon />
      ),
    },
    {
      label: "Duplicate",
      icon: (
        <CopyIcon />
      ),
    },
    {
      label: "Move to",
      icon: (
        <CornerUpRightIcon />
      ),
    },
    {
      label: "Move to Trash",
      icon: (
        <Trash2Icon />
      ),
    },
  ],
  [
    {
      label: "Undo",
      icon: (
        <CornerUpLeftIcon />
      ),
    },
    {
      label: "View analytics",
      icon: (
        <ChartLineIcon />
      ),
    },
    {
      label: "Version History",
      icon: (
        <GalleryVerticalEndIcon />
      ),
    },
    {
      label: "Show delete pages",
      icon: (
        <TrashIcon />
      ),
    },
    {
      label: "Notifications",
      icon: (
        <BellIcon />
      ),
    },
  ],
  [
    {
      label: "Import",
      icon: (
        <ArrowUpIcon />
      ),
    },
    {
      label: "Export",
      icon: (
        <ArrowDownIcon />
      ),
    },
  ],
]
export function NavActions() {
  const [isOpen, setIsOpen] = React.useState(false)
  React.useEffect(() => {
    setIsOpen(true)
  }, [])
  return (
    <div className="flex items-center gap-2 font-item">
      <div className="hidden font-medium text-ink-soft md:inline-block">
        Edit Oct 08
      </div>
      <Button aria-label="Add to favourites" variant="ghost" size="icon" className="h-7 w-7">
        <StarIcon />
      </Button>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger aria-label="More"
          render={
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 data-open:bg-float-item-hover"
            />
          }
        >
          <EllipsisIcon />
        </PopoverTrigger>
        <PopoverContent
          className="w-56 overflow-hidden rounded-lg p-0"
          align="end"
        >
          <Sidebar collapsible="none" className="bg-transparent">
            <SidebarContent>
              {data.map((group, index) => (
                <SidebarGroup key={index} className="border-b last:border-none">
                  <SidebarGroupContent className="gap-0">
                    <SidebarMenu>
                      {group.map((item, index) => (
                        <SidebarMenuItem key={index}>
                          <SidebarMenuButton>
                            {item.icon} <span>{item.label}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              ))}
            </SidebarContent>
          </Sidebar>
        </PopoverContent>
      </Popover>
    </div>
  )
}
