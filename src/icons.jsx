import React from 'react'

function Svg({ size = 15, className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const IconPlus = p => <Svg {...p}><path d="M8 3.2v9.6M3.2 8h9.6" /></Svg>
export const IconClose = p => <Svg {...p}><path d="M4 4l8 8M12 4l-8 8" /></Svg>
export const IconCheck = p => <Svg {...p}><path d="M3.2 8.4l3 3 6.6-6.8" /></Svg>
export const IconMore = p => <Svg {...p}><circle cx="3.5" cy="8" r=".9" fill="currentColor" stroke="none" /><circle cx="8" cy="8" r=".9" fill="currentColor" stroke="none" /><circle cx="12.5" cy="8" r=".9" fill="currentColor" stroke="none" /></Svg>
export const IconSearch = p => <Svg {...p}><circle cx="7.2" cy="7.2" r="4.2" /><path d="M10.4 10.4L13.4 13.4" /></Svg>
export const IconLocate = p => <Svg {...p}><circle cx="8" cy="8" r="4.2" /><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none" /><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2" /></Svg>
export const IconSidebar = p => <Svg {...p}><rect x="2" y="2.6" width="12" height="10.8" rx="1.8" /><path d="M6 2.6v10.8" /></Svg>
export const IconPanelRight = p => <Svg {...p}><rect x="2" y="2.6" width="12" height="10.8" rx="1.8" /><path d="M10 2.6v10.8" /></Svg>
export const IconSparkles = p => <Svg {...p}><path d="M8 2l1.2 3.8L13 7l-3.8 1.2L8 12l-1.2-3.8L3 7l3.8-1.2L8 2z" /><path d="M12.6 10.4l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5z" /></Svg>
export const IconFormat = p => <Svg {...p}><path d="M2.5 4h11M5 8h8.5M2.5 12h11" /></Svg>
export const IconTrimLines = p => <Svg {...p}><path d="M2.5 3.8h11M2.5 12.2h11M6 8h4" /><path d="M8 5.2v1.2M8 9.6v1.2" /></Svg>
export const IconFocus = p => <Svg {...p}><path d="M2.5 6V3.5a1 1 0 0 1 1-1H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10" /></Svg>
export const IconFocusExit = p => <Svg {...p}><path d="M6 2.5V5a1 1 0 0 1-1 1H2.5M10 2.5V5a1 1 0 0 0 1 1h2.5M13.5 10H11a1 1 0 0 0-1 1v2.5M2.5 10H5a1 1 0 0 1 1 1v2.5" /></Svg>
export const IconUndo = p => <Svg {...p}><path d="M5.6 4.4L2.6 7.4l3 3" /><path d="M3 7.4h6.4a3.6 3.6 0 1 1 0 7.2H7.6" transform="translate(0 -1.8)" /></Svg>
export const IconRedo = p => <Svg {...p}><path d="M10.4 4.4l3 3-3 3" /><path d="M13 7.4H6.6a3.6 3.6 0 1 0 0 7.2h1.8" transform="translate(0 -1.8)" /></Svg>
export const IconChevronDown = p => <Svg {...p}><path d="M4.2 6.2L8 10l3.8-3.8" /></Svg>
export const IconChevronRight = p => <Svg {...p}><path d="M6.2 4.2L10 8l-3.8 3.8" /></Svg>
export const IconChevronUp = p => <Svg {...p}><path d="M4.2 9.8L8 6l3.8 3.8" /></Svg>
export const IconEdit = p => <Svg {...p}><path d="M10.8 2.8l2.4 2.4-7.2 7.2-3 .6.6-3 7.2-7.2z" /></Svg>
export const IconTrash = p => <Svg {...p}><path d="M2.8 4.4h10.4M6 4.4V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.4M4.4 4.4l.6 8.4a1 1 0 0 0 1 .9h4a1 1 0 0 0 1-.9l.6-8.4" /></Svg>
export const IconRefresh = p => <Svg {...p}><path d="M13 7.6a5 5 0 1 1-1.3-3.2L13 5.7" /><path d="M13 2.5v3.2H9.8" /></Svg>
export const IconFolder = p => <Svg {...p}><path d="M2.2 4.2a1.2 1.2 0 0 1 1.2-1.2h3l1.4 1.5h4.8a1.2 1.2 0 0 1 1.2 1.2v6.1a1.2 1.2 0 0 1-1.2 1.2H3.4a1.2 1.2 0 0 1-1.2-1.2V4.2z" /></Svg>
export const IconSettings = p => <Svg {...p}><circle cx="8" cy="8" r="2.1" /><path d="M8 2.2v1.4M8 12.4v1.4M2.2 8h1.4M12.4 8h1.4M3.9 3.9l1 1M11.1 11.1l1 1M12.1 3.9l-1 1M4.9 11.1l-1 1" /></Svg>
export const IconBook = p => <Svg {...p}><path d="M3 2.8h7.5a2 2 0 0 1 2 2v8.4H4.5A1.5 1.5 0 0 1 3 11.7V2.8z" /><path d="M3 11.7A1.5 1.5 0 0 1 4.5 10.2h8" /></Svg>
export const IconFileText = p => <Svg {...p}><path d="M4.2 2.2h5.2l3.4 3.4v8.2a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z" /><path d="M9 2.2v3.6h3.6M5.6 8.4h4.8M5.6 11h3.4" /></Svg>
export const IconList = p => <Svg {...p}><path d="M3 4h10M3 8h10M3 12h6.5" /></Svg>
export const IconUsers = p => <Svg {...p}><circle cx="6.2" cy="5.8" r="2.2" /><path d="M2.2 13c.4-2.4 2-3.6 4-3.6s3.6 1.2 4 3.6" /><path d="M10.4 4.2a1.9 1.9 0 0 1 0 3.6M11.4 9.8c1.3.4 2.1 1.4 2.4 3.2" /></Svg>
export const IconCompass = p => <Svg {...p}><circle cx="8" cy="8" r="5.6" /><path d="M10.4 5.6L9.1 9.1 5.6 10.4l1.3-3.5 3.5-1.3z" /></Svg>
export const IconHistory = p => <Svg {...p}><path d="M3 8a5 5 0 1 0 1.5-3.6L3 5.9" /><path d="M3 2.8v3.1h3.1M8 5.2v3l2 1.4" /></Svg>
export const IconDownload = p => <Svg {...p}><path d="M8 2.5v7.8M4.8 7.6L8 10.8l3.2-3.2M2.8 13h10.4" /></Svg>
export const IconWand = p => <Svg {...p}><path d="M3 13L10.8 5.2l2 2L5 15l-2-2z" transform="translate(0 -1)" /><path d="M11 2.2v1.6M13.8 5h-1.6M4.4 3.8v1.6M5.2 4.6H3.6" /></Svg>
export const IconDiff = p => <Svg {...p}><path d="M5.2 3v5M2.7 5.5h5M2.7 11.8h5M10.8 4.2v7.6M8.3 8h5" opacity=".9" /></Svg>
export const IconPin = p => <Svg {...p}><path d="M5.2 2.6h5.6v3.2l1.6 2.2H3.6l1.6-2.2V2.6zM8 8v5.4" /></Svg>
export const IconArrowUp = p => <Svg {...p}><path d="M8 12.6V3.6M4.4 7L8 3.4 11.6 7" /></Svg>
export const IconArrowDown = p => <Svg {...p}><path d="M8 3.4v9M4.4 9L8 12.6 11.6 9" /></Svg>
export const IconLibrary = p => <Svg {...p}><path d="M3 3h3v10H3zM7.5 3h3v10h-3zM12 4.5l2 8.2-2.2.5-2-8.2z" /></Svg>
export const IconQuote = p => <Svg {...p}><path d="M3.5 6.5c0-2 1.2-3.2 3-3.5M3.5 6.5h2.7v3.2H3.5zM9.8 6.5c0-2 1.2-3.2 3-3.5M9.8 6.5h2.7v3.2H9.8z" /></Svg>
export const IconShare = p => <Svg {...p}><circle cx="12" cy="3.8" r="1.6" /><circle cx="4" cy="8" r="1.6" /><circle cx="12" cy="12.2" r="1.6" /><path d="M5.4 7.3l5.1-2.8M5.4 8.7l5.1 2.8" /></Svg>
export const IconPulse = p => <Svg {...p}><path d="M2 8.5h2.6l1.7-4 2.4 7 1.7-3H14" /></Svg>
export const IconNote = p => <Svg {...p}><path d="M3 3h10v7.5L10.5 13H3z" /><path d="M10 10.5V13M5.5 6.2h5M5.5 8.6h3" /></Svg>
