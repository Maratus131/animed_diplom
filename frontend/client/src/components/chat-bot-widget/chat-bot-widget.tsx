import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { sendChatMessageAction } from '../../store/api-actions/chat'
import { createGuestAppointmentRequestAction } from '../../store/api-actions/guest-appointment-requests'
import type { ChatAction, ChatMessageResponse, ChatServiceRecommendation } from '../../types/chat'
import { AuthorizationStatus } from '../../const'

import {
  addChatItem,
  clearChatItems,
  removeChatTyping,
  setChatHasGreeted,
  setChatOpen,
  setChatSending,
  setChatSessionId,
} from '../../store/action'
import type { ChatItem } from '../../store/action'
import {
  getChatHasGreeted,
  getChatIsOpen,
  getChatIsSending,
  getChatItems,
  getChatSessionId,
} from '../../store/selectors'
import GuestAppointmentRequestModal, { GuestAppointmentRequestPayload } from '../guest-appointment-request-modal/guest-appointment-request-modal'
import './chat-bot-widget.css'

type ChatBotWidgetProps = {
  onRecommendService?: (serviceId: number, summary?: string | null) => void
}

const SESSION_KEY = 'animed_chat_session_id'

function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 14.5c-1.7 0-3-1.3-3-3V8.8c0-1.7 1.3-3 3-3h8c1.7 0 3 1.3 3 3v2.7c0 1.7-1.3 3-3 3H12l-3.5 3.2V14.5H8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.2 10.2h.01M12 10.2h.01M14.8 10.2h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 12l15-7-6.2 15-2.2-6.2L4.5 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M19.5 5l-8.4 8.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function createId() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`
}

function getStoredSessionId() {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function storeSessionId(sessionId: string) {
  try {
    localStorage.setItem(SESSION_KEY, sessionId)
  } catch {
    // ignore
  }
}

function clearStoredSessionId() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

function ChatBotWidget({ onRecommendService }: ChatBotWidgetProps) {
  const dispatch = useAppDispatch()
  const authorizationStatus = useAppSelector((state) => state.authorizationStatus)
  const isOpen = useAppSelector(getChatIsOpen)
  const isSending = useAppSelector(getChatIsSending)
  const items = useAppSelector(getChatItems)
  const hasGreeted = useAppSelector(getChatHasGreeted)
  const chatSessionId = useAppSelector(getChatSessionId)
  const [inputValue, setInputValue] = useState('')
  const [showPulse, setShowPulse] = useState(true)
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false)
  const [guestRequestSummary, setGuestRequestSummary] = useState<string | null>(null)

  const bodyRef = useRef<HTMLDivElement | null>(null)
  const previousAuthorizationStatusRef = useRef(authorizationStatus)
  const hasAnyMessage = useMemo(
    () => items.some((item) => item.type === 'text'),
    [items],
  )

  useEffect(() => {
    const previousAuthorizationStatus = previousAuthorizationStatusRef.current
    previousAuthorizationStatusRef.current = authorizationStatus

    if (
      authorizationStatus === AuthorizationStatus.Auth
      && previousAuthorizationStatus !== AuthorizationStatus.Auth
    ) {
      clearStoredSessionId()
      dispatch(clearChatItems())
      setGuestRequestSummary(null)
    }
  }, [authorizationStatus, dispatch])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    if (!hasGreeted) {
      dispatch(setChatHasGreeted(true))
      dispatch(addChatItem({
        id: createId(),
        role: 'bot',
        type: 'text',
        content: 'Здравствуйте! Я помогу вам записаться на прием.',
      }))
    }
  }, [dispatch, hasGreeted, isOpen])

  useEffect(() => {
    if (chatSessionId) {
      return
    }
    const stored = getStoredSessionId()
    if (stored) {
      dispatch(setChatSessionId(stored))
    }
  }, [chatSessionId, dispatch])

  useEffect(() => {
    if (!isOpen) {
      return
    }
    const body = bodyRef.current
    if (!body) {
      return
    }
    body.scrollTop = body.scrollHeight
  }, [items, isOpen])

  const addTyping = () => {
    dispatch(addChatItem({ id: 'typing', role: 'bot', type: 'typing' }))
  }

  const sendMessage = async (message: string) => {
    if (isSending) {
      return
    }

    const trimmed = message.trim()
    if (!trimmed) {
      return
    }

    dispatch(setChatSending(true))
    setShowPulse(false)

    const userItem: ChatItem = {
      id: createId(),
      role: 'user',
      type: 'text',
      content: trimmed,
    }

    dispatch(addChatItem(userItem))
    setInputValue('')
    addTyping()

    try {
      const resultAction = await dispatch(sendChatMessageAction({ sessionId: chatSessionId, message: trimmed }))
      if (!sendChatMessageAction.fulfilled.match(resultAction)) {
        throw new Error('Не удалось отправить сообщение')
      }

      const data: ChatMessageResponse = resultAction.payload
      storeSessionId(data.session_id)
      dispatch(setChatSessionId(data.session_id))

      dispatch(removeChatTyping())

      const botItem: ChatItem = {
        id: createId(),
        role: 'bot',
        type: 'text',
        content: data.message || 'Не смог сформировать ответ. Попробуйте ещё раз.',
        action: data.action,
        service: data.service,
        summary: data.summary,
      }

      dispatch(addChatItem(botItem))
    } catch (error) {
      dispatch(removeChatTyping())
      dispatch(addChatItem({
        id: createId(),
        role: 'bot',
        type: 'text',
        content: 'Не удалось связаться с помощником. Попробуйте ещё раз.',
        action: 'FALLBACK',
      }))
    } finally {
      dispatch(setChatSending(false))
    }
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (evt) => {
    if (evt.key !== 'Enter') {
      return
    }

    if (evt.shiftKey) {
      return
    }

    evt.preventDefault()
    void sendMessage(inputValue)
  }

  const handleSubmit = () => void sendMessage(inputValue)

  const renderTyping = () => (
    <div className="chat-bot-widget__typing" aria-label="Печатает...">
      <span />
      <span />
      <span />
    </div>
  )

  const renderBotActions = (item: { action?: ChatAction; service?: ChatServiceRecommendation | null; summary?: string | null }) => {
    if (item.action === 'OFFER_LEAVE_CONTACTS_GUEST') {
      return (
        <div className="chat-bot-widget__service-actions">
          <span className="chat-bot-widget__hint">Оставьте контакты через форму — я подставлю описание обращения в комментарий.</span>
          <button
            type="button"
            className="chat-bot-widget__cta chat-bot-widget__cta--primary"
            onClick={() => {
              setGuestRequestSummary(item.summary || null)
              setIsGuestModalOpen(true)
            }}
          >
            Оставить контакты
          </button>
        </div>
      )
    }

    if (item.action === 'OFFER_BOOKING_AUTH' && item.service) {
      return (
        <div className="chat-bot-widget__service-actions">
          <button
            type="button"
            className="chat-bot-widget__cta chat-bot-widget__cta--primary"
            onClick={() => {
              onRecommendService?.(item.service!.id, item.summary)
              dispatch(setChatOpen(false))
            }}
          >
            Перейти к записи
          </button>
        </div>
      )
    }

    return null
  }

  const submitGuestRequest = async (payload: GuestAppointmentRequestPayload) => {
    const resultAction = await dispatch(createGuestAppointmentRequestAction({
      ...payload,
      chatSummary: payload.chatSummary ?? guestRequestSummary,
    }))
    if (!createGuestAppointmentRequestAction.fulfilled.match(resultAction)) {
      throw new Error('Не удалось отправить заявку')
    }
  }

  return (
    <>
      <div className="chat-bot-widget" aria-live="polite">
        <div className={`chat-bot-widget__panel${isOpen ? ' chat-bot-widget__panel--open' : ''}`} role="dialog" aria-label="AI помощник">
          <div className="chat-bot-widget__header">
            <div className="chat-bot-widget__title-wrap">
              <div className="chat-bot-widget__title-row">
                <h3 className="chat-bot-widget__title">AI помощник</h3>
                <span className="chat-bot-widget__online">
                  <span className="chat-bot-widget__dot" />
                  online
                </span>
              </div>
              <p className="chat-bot-widget__subtitle">Помогу записаться на прием</p>
            </div>

            <button className="chat-bot-widget__close" type="button" onClick={() => dispatch(setChatOpen(false))} aria-label="Закрыть чат">
              <CloseIcon />
            </button>
          </div>

          <div className="chat-bot-widget__body" ref={bodyRef}>
            {items.map((item) => {
              if (item.type === 'typing') {
                return (
                  <div key={item.id} className="chat-bot-widget__msg chat-bot-widget__msg--bot">
                    <div className="chat-bot-widget__bubble chat-bot-widget__bubble--bot">
                      {renderTyping()}
                    </div>
                  </div>
                )
              }

              const isUser = item.role === 'user'
              const bubbleClass = `chat-bot-widget__bubble ${isUser ? 'chat-bot-widget__bubble--user' : 'chat-bot-widget__bubble--bot'}`
              const rowClass = `chat-bot-widget__msg ${isUser ? 'chat-bot-widget__msg--user' : 'chat-bot-widget__msg--bot'}`

              return (
                <div key={item.id} className={rowClass}>
                  <div className={bubbleClass}>
                    {item.content}

                    {!isUser && item.service && (
                      <div className="chat-bot-widget__service">
                        <div className="chat-bot-widget__service-head">
                          <span className="chat-bot-widget__service-name">{item.service.name}</span>
                          <span className="chat-bot-widget__service-meta">
                            {item.service.price} ₽ · {item.service.duration_minutes} мин
                          </span>
                        </div>

                        {item.service.description ? (
                          <div className="chat-bot-widget__service-meta">{item.service.description}</div>
                        ) : null}

                        {renderBotActions(item)}
                      </div>
                    )}

                    {!isUser && !item.service && renderBotActions(item)}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="chat-bot-widget__footer">
            {authorizationStatus === AuthorizationStatus.NoAuth ? (
              <button
                className="chat-bot-widget__appointment"
                type="button"
                onClick={() => {
                  setGuestRequestSummary(null)
                  setIsGuestModalOpen(true)
                }}
              >
                Записаться на приём
              </button>
            ) : null}
            <div className="chat-bot-widget__composer">
              <textarea
                className="chat-bot-widget__input"
                placeholder={hasAnyMessage ? 'Напишите сообщение…' : 'Опишите симптомы или задайте вопрос…'}
                value={inputValue}
                onChange={(evt) => setInputValue(evt.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSending}
                rows={1}
              />

              <button
                className="chat-bot-widget__send"
                type="button"
                disabled={isSending || !inputValue.trim()}
                onClick={handleSubmit}
                aria-label="Отправить"
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="chat-bot-widget__fab"
          onClick={() => dispatch(setChatOpen(!isOpen))}
          aria-label={isOpen ? 'Свернуть чат' : 'Открыть чат'}
        >
          {showPulse && !isOpen ? <span className="chat-bot-widget__fab-pulse" aria-hidden="true" /> : null}
          <ChatIcon />
        </button>
      </div>

      <GuestAppointmentRequestModal
        open={isGuestModalOpen}
        onOpenChange={setIsGuestModalOpen}
        initialComment={guestRequestSummary}
        onSubmit={submitGuestRequest}
      />
    </>
  )
}

export default ChatBotWidget
