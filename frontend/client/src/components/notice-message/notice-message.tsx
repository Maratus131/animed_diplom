import { JSX } from 'react'
import { useAppSelector } from '../../hooks'
import './notice-message.css'

function NoticeMessage(): JSX.Element | null {
  const notice = useAppSelector((state) => state.notice)

  return notice ? <div className="notice-message">{notice}</div> : null
}

export { NoticeMessage }

