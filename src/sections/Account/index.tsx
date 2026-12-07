import { ArrowUpRight } from 'lucide-react'
import { Fragment } from 'react'
import CopyButton from '@/components/CopyButton'
import Reveal from '@/components/Reveal'
import Section from '@/components/Section'
import { useToast } from '@/components/toast-context'
import { wedding } from '@/config/wedding'
import { openAppScheme } from '@/lib/openApp'
import { accounts, isSampleData, type Account } from '@/lib/private'
import Accordion from './Accordion'
import { accountGroups, copyValue, payLinks } from './accounts'

const groups = accountGroups(accounts)

function AccountRow({ account }: { account: Account }) {
  const links = payLinks(account)
  const toast = useToast()
  return (
    <li className="ml-5 py-3.5 pr-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-body text-ink">{account.holder}</p>
          <p className="text-subhead text-ink-muted tabular-nums">
            {account.bank} {account.number}
          </p>
        </div>
        <CopyButton text={copyValue(account)} successMessage="계좌번호가 복사되었습니다" className="shrink-0" />
      </div>
      {links.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {links.map((link) => (
            <a
              key={link.key}
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              onClick={
                link.external
                  ? undefined
                  : (e) => {
                      e.preventDefault()
                      openAppScheme(link.href, {
                        timeoutMs: 2500,
                        onFail: () => toast.show(`${link.label} 앱이 설치되어 있어야 합니다`),
                      })
                    }
              }
              className={`pressable inline-flex h-11 items-center gap-1 rounded-full bg-fill px-3.5 text-subhead font-semibold text-accent select-none hover:bg-fill-strong active:bg-fill-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill ${link.external ? '' : '[-webkit-touch-callout:none]'}`}
            >
              {link.label}
              <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
              <span className="sr-only">{link.external ? '로 송금 (새 창)' : '로 송금 (앱 열림)'}</span>
            </a>
          ))}
        </div>
      )}
    </li>
  )
}

export default function Account() {
  return (
    <Section
      id="account"
      tone="grouped"
      eyebrow={wedding.account.eyebrow}
      title={wedding.account.title}
      intro={wedding.account.intro.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
      badge={
        isSampleData ? (
          <span className="rounded-full bg-accent-soft px-3 py-0.5 text-footnote font-semibold text-accent">예시 계좌</span>
        ) : undefined
      }
    >
      {groups.length > 0 && (
        <Reveal className="space-y-3">
          {groups.map((group) => (
            <div key={group.side} className="tile overflow-hidden">
              <Accordion id={`account-${group.side}`} title={group.title}>
                <ul className="[&>li:not(:first-child)]:border-t [&>li]:border-line">
                  {group.entries.map((account, i) => (
                    <AccountRow key={i} account={account} />
                  ))}
                </ul>
              </Accordion>
            </div>
          ))}
        </Reveal>
      )}
    </Section>
  )
}
