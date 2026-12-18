export type PersonaId = 'founders' | 'recruiters' | 'agencies'

export interface SequenceStep {
  id: string
  dayLabel: string
  title: string
  actionLabel: string
  waitLabel?: string
  /** Supports {{firstName}}, {{company}}, and {{role}} tokens */
  template: string
}

export interface SampleLead {
  firstName: string
  lastName: string
  role: string
  company: string
  replyText: string
  replyTimestamp: string
}

export interface HeroSampleMeta {
  dailyStart: number
  dailyAfter: number
  queuedTime: string
  inviteTime: string
  replyTime: string
}

export interface CampaignPreset {
  id: PersonaId
  label: string
  defaultPrompt: string
  audienceSummary: string
  leadPoolSize: number
  lead: SampleLead
  heroSample: HeroSampleMeta
  steps: [SequenceStep, SequenceStep, SequenceStep]
}

export function shouldIgnoreShortcut(e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey) return true
  if (document.querySelector('[role="dialog"]')) return true
  const target = e.target as HTMLElement | null
  if (!target) return false
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  )
}

/**
 * Verified claims observed directly on ampliflow.in:
 * - "25 connection requests a day per LinkedIn account, on every plan"
 * - "Working hours, random gaps, daily caps"
 * - "Stops when they reply"
 * - "Never opens a second conversation with someone you already messaged"
 */
export const VERIFIED_SAFETY_RULES = [
  'Max 25 connection requests/day',
  'Working hours & random gaps',
  'Stops when they reply',
  'Never opens a second conversation',
] as const

export const CAMPAIGN_PRESETS: Record<PersonaId, CampaignPreset> = {
  founders: {
    id: 'founders',
    label: 'Founders',
    defaultPrompt:
      'Founders of seed-stage B2B SaaS companies in India. Looking for 15-min design partner chats.',
    audienceSummary: 'Seed-stage SaaS founders · India · 120 leads',
    leadPoolSize: 120,
    heroSample: {
      dailyStart: 17,
      dailyAfter: 18,
      queuedTime: '09:12',
      inviteTime: '11:47',
      replyTime: '14:03',
    },
    lead: {
      firstName: 'Priya',
      lastName: 'Shah',
      role: 'Co-founder',
      company: 'Northwind',
      replyText: 'Thanks for connecting. Tuesday works — send a calendar invite?',
      replyTimestamp: 'Thu 11:42',
    },
    steps: [
      {
        id: 'invite',
        dayLabel: 'Day 1',
        title: 'Connection Invite',
        actionLabel: 'Note on connect',
        template:
          'Hi {{firstName}}, following what you’re building at {{company}}. Would love to connect and swap notes.',
      },
      {
        id: 'followup',
        dayLabel: 'Day 3',
        title: 'Follow-up DM',
        actionLabel: 'Sent if accepted',
        waitLabel: 'Wait 2d after accept',
        template:
          'Thanks for connecting, {{firstName}}. Saw {{company}} is scaling outbound — open to a quick 15-min chat on how founders run it in ~90 mins/week?',
      },
      {
        id: 'lastnote',
        dayLabel: 'Day 7',
        title: 'Last Note',
        actionLabel: 'Final nudge',
        waitLabel: 'Wait 4d if no reply',
        template:
          'Last ping here {{firstName}} — happy to send a 2-min walkthrough for {{company}} instead if this week is packed.',
      },
    ],
  },
  recruiters: {
    id: 'recruiters',
    label: 'Recruiters',
    defaultPrompt:
      'Senior React & TypeScript engineers in Bengaluru or remote-India open to early-stage product teams.',
    audienceSummary: 'Senior React Engineers · India · 100 leads',
    leadPoolSize: 100,
    heroSample: {
      dailyStart: 11,
      dailyAfter: 12,
      queuedTime: '09:30',
      inviteTime: '12:15',
      replyTime: '15:18',
    },
    lead: {
      firstName: 'Arjun',
      lastName: 'Patel',
      role: 'Staff Frontend Engineer',
      company: 'BrightLabs',
      replyText: 'Open to a quick chat this week — what is the product?',
      replyTimestamp: 'Wed 15:18',
    },
    steps: [
      {
        id: 'invite',
        dayLabel: 'Day 1',
        title: 'Connection Invite',
        actionLabel: 'Note on connect',
        template:
          'Hi {{firstName}}, liked your frontend work at {{company}}. Reaching out directly — would be great to connect.',
      },
      {
        id: 'followup',
        dayLabel: 'Day 3',
        title: 'Role Context DM',
        actionLabel: 'Sent if accepted',
        waitLabel: 'Wait 2d after accept',
        template:
          'Thanks {{firstName}}! As {{role}} at {{company}}, thought you might enjoy shipping UI fast with a small founding team. Open to a 15-min intro?',
      },
      {
        id: 'lastnote',
        dayLabel: 'Day 7',
        title: 'Last Note',
        actionLabel: 'Final nudge',
        waitLabel: 'Wait 4d if no reply',
        template:
          'No pressure at all, {{firstName}} — leaving the door open in case you explore something new after {{company}}.',
      },
    ],
  },
  agencies: {
    id: 'agencies',
    label: 'Agencies',
    defaultPrompt:
      'Heads of Growth at Series A B2B startups on behalf of our client Northwind Studio.',
    audienceSummary: 'Heads of Growth · Series A · 80 leads',
    leadPoolSize: 80,
    heroSample: {
      dailyStart: 19,
      dailyAfter: 20,
      queuedTime: '09:05',
      inviteTime: '10:09',
      replyTime: '13:40',
    },
    lead: {
      firstName: 'Emma',
      lastName: 'Torres',
      role: 'Head of Growth',
      company: 'Fieldmark',
      replyText: 'Send over two case studies — interested for Q1.',
      replyTimestamp: 'Tue 10:09',
    },
    steps: [
      {
        id: 'invite',
        dayLabel: 'Day 1',
        title: 'Connection Invite',
        actionLabel: 'Note on connect',
        template:
          'Hi {{firstName}}, been tracking {{company}}’s launch velocity. Would love to add you to my network.',
      },
      {
        id: 'followup',
        dayLabel: 'Day 3',
        title: 'Case Study DM',
        actionLabel: 'Sent if accepted',
        waitLabel: 'Wait 2d after accept',
        template:
          'Appreciate the connect, {{firstName}}. Happy to share how we’d approach it for {{company}}.',
      },
      {
        id: 'lastnote',
        dayLabel: 'Day 7',
        title: 'Last Note',
        actionLabel: 'Final nudge',
        waitLabel: 'Wait 4d if no reply',
        template:
          'Wrapping up my follow-ups for the week, {{firstName}}. Ping me anytime if pipeline comes up on {{company}}’s radar.',
      },
    ],
  },
}
