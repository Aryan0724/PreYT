"use client";

export type IconName =
  | "scissors"
  | "clock"
  | "contrast"
  | "sparkles"
  | "layout"
  | "trending"
  | "upload"
  | "check"
  | "alert"
  | "arrow"
  | "shield"
  | "compare"
  | "eye"
  | "radar"
  | "thumbUp"
  | "thumbDown"
  | "book"
  | "close"
  | "plus"
  | "search"
  | "bell"
  | "help"
  | "sidebar"
  | "filter"
  | "home"
  | "sliders"
  | "barChart"
  | "zap";

export function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "scissors":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="5.5" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="5.5" cy="14.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M7.4 6.8L16 14.5M16 5.5L7.4 13.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "clock":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="4"
            width="15"
            height="12"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M11.5 11.5H15V13.5H11.5V11.5Z" fill="currentColor" />
          <path
            d="M5.5 7.5H10.5M5.5 10.2H8.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "contrast":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 3A7 7 0 0 1 10 17V3Z" fill="currentColor" />
        </svg>
      );
    case "sparkles":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.5L11.7 7.3L16.5 9L11.7 10.7L10 15.5L8.3 10.7L3.5 9L8.3 7.3L10 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 13.5L16.2 15.3L18 16L16.2 16.7L15.5 18.5L14.8 16.7L13 16L14.8 15.3L15.5 13.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case "layout":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13"
            rx="2.4"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M2.5 8H17.5M8 8V16.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "trending":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3 14L8 9L11.2 12.2L17 6.2M17 6.2H13M17 6.2V10.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "upload":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 13V4.5M10 4.5L6.8 7.7M10 4.5L13.2 7.7M3.5 13.5V15C3.5 15.8 4.2 16.5 5 16.5H15C15.8 16.5 16.5 15.8 16.5 15V13.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "check":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M4.5 10.5L8.2 14.2L15.5 6.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "alert":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 3.2L17.2 16H2.8L10 3.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 8.2V11.5M10 13.8H10.01"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "arrow":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5.5 14.5L14.5 5.5M14.5 5.5H7.5M14.5 5.5V12.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "shield":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.8L16 5.3V9.6C16 13.4 13.4 16.3 10 17.4C6.6 16.3 4 13.4 4 9.6V5.3L10 2.8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M7.4 10.1L9.2 11.9L12.8 8.3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "compare":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="4.5"
            width="6.2"
            height="11"
            rx="1.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="11.3"
            y="4.5"
            width="6.2"
            height="11"
            rx="1.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M10 2.5V17.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2" />
        </svg>
      );
    case "eye":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M2.5 10C4.3 6.6 7 5 10 5C13 5 15.7 6.6 17.5 10C15.7 13.4 13 15 10 15C7 15 4.3 13.4 2.5 10Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "radar":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="10" cy="10" r="3.6" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 10L15 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="10" cy="10" r="1.2" fill="currentColor" />
        </svg>
      );
    case "thumbUp":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 4.2L15.4 11.2H12.2V16H7.8V11.2H4.6L10 4.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "thumbDown":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 15.8L4.6 8.8H7.8V4H12.2V8.8H15.4L10 15.8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "book":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.5 4.5C3.5 3.9 4 3.5 4.6 3.5H9.2C9.6 3.5 10 3.9 10 4.3V16.2C9.3 15.6 8.4 15.3 7.5 15.3H4.6C4 15.3 3.5 14.9 3.5 14.3V4.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M16.5 4.5C16.5 3.9 16 3.5 15.4 3.5H10.8C10.4 3.5 10 3.9 10 4.3V16.2C10.7 15.6 11.6 15.3 12.5 15.3H15.4C16 15.3 16.5 14.9 16.5 14.3V4.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case "close":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "plus":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 4.5V15.5M4.5 10H15.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "search":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M13.2 13.2L16.5 16.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "bell":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5.5 13.5V9C5.5 6.5 7.5 4.5 10 4.5C12.5 4.5 14.5 6.5 14.5 9V13.5L16 15H4L5.5 13.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M8.5 15.5C8.8 16.3 9.3 16.8 10 16.8C10.7 16.8 11.2 16.3 11.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "help":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8.2 7.8C8.4 6.8 9.2 6.3 10.1 6.3C11.1 6.3 11.9 7 11.9 7.9C11.9 8.7 11.3 9.1 10.6 9.5C10.1 9.8 9.9 10.2 9.9 10.9V11.3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="10" cy="13.7" r="0.8" fill="currentColor" />
        </svg>
      );
    case "sidebar":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4V16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "filter":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.5 5.5H16.5M6 10H14M8.5 14.5H11.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "home":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.5 9.2L10 3.8L16.5 9.2V15.5C16.5 16.1 16 16.5 15.4 16.5H4.6C4 16.5 3.5 16.1 3.5 15.5V9.2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sliders":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5 4V16M10 4V16M15 4V16M3.5 7H6.5M8.5 12.5H11.5M13.5 8.5H16.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "barChart":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M4 16V10M9.5 16V5M15 16V8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "zap":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M11 2.8L4.5 11.2H10L9 17.2L15.5 8.8H10L11 2.8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
