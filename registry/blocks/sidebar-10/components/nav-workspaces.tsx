// shadcn/ui's sidebar-10 block (MIT, shadcn), in style-kit's tokens. Imported by scripts/import-blocks.mjs.
"use client"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { ChevronRightIcon, EllipsisIcon, PlusIcon } from "lucide-react"

export function NavWorkspaces({
  workspaces,
}: {
  workspaces: {
    name: string
    pages: {
      name: string
    }[]
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Workspaces</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {workspaces.map((workspace) => (
            <Collapsible render={<SidebarMenuItem />} key={workspace.name}>
                <SidebarMenuButton render={<a href="#" />}>
                  <span>{workspace.name}</span>
                </SidebarMenuButton>
                <SidebarMenuAction aria-label="Show pages"
                  render={<CollapsibleTrigger />}
                  className="left-2 bg-float-item-hover text-ink data-open:rotate-90"
                  showOnHover
                >
                  <ChevronRightIcon />
                </SidebarMenuAction>
                <SidebarMenuAction aria-label="Add" showOnHover>
                  <PlusIcon />
                </SidebarMenuAction>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {workspace.pages.map((page) => (
                      <SidebarMenuSubItem key={page.name}>
                        <SidebarMenuSubButton render={<a href="#" />}>
                          <span>{page.name}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
          ))}
          <SidebarMenuItem>
            <SidebarMenuButton className="text-ink/70">
              <EllipsisIcon />
              <span>More</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
