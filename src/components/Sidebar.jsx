'use client'

import { 
  Sidebar as SidebarWrapper, 
  SidebarBody, 
  DesktopSidebar, 
  MobileSidebar,
} from './AnimatedSidebar'
import { SidebarContent } from './SidebarContent'

export default function Sidebar({ activeView, onViewChange, onBackToLibrary }) {
  return (
    <SidebarWrapper>
      <SidebarBody>
        <DesktopSidebar>
          <SidebarContent 
            activeView={activeView}
            onViewChange={onViewChange}
            onBackToLibrary={onBackToLibrary}
          />
        </DesktopSidebar>
        <MobileSidebar>
          <SidebarContent 
            activeView={activeView}
            onViewChange={onViewChange}
            onBackToLibrary={onBackToLibrary}
          />
        </MobileSidebar>
      </SidebarBody>
    </SidebarWrapper>
  )
}
