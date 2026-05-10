import { Alert } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import AdminShell from '../admin-panel/admin-shell/admin-shell'
import { AppRoute } from '../../const'
import { processErrorHandle } from '../../services/process-error-handle'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { getUserData } from '../../store/selectors'
import { isAdminUser } from '../../utils/routing'
import type { PromptContentDto, PromptFileDto, UpdatePromptRequest } from '../../types/prompts'
import { fetchPromptContentAction, fetchPromptFilesAction, updatePromptContentAction } from '../../store/api-actions'
import './admin-prompts-page.css'

function AdminPromptsPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(getUserData)
  const [files, setFiles] = useState<PromptFileDto[]>([])
  const [activeName, setActiveName] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const activeFile = useMemo(
    () => files.find((file) => file.name === activeName) ?? null,
    [activeName, files],
  )

  const refreshFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      const resultAction = await dispatch(fetchPromptFilesAction())
      if (fetchPromptFilesAction.fulfilled.match(resultAction)) {
        setFiles(resultAction.payload)
        if (!activeName && resultAction.payload.length > 0) {
          setActiveName(resultAction.payload[0].name)
        }
      } else {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ СЃРїРёСЃРѕРє РїСЂРѕРјРїС‚РѕРІ')
      }
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось загрузить список промптов')
    } finally {
      setIsLoading(false)
    }
  }, [activeName, dispatch])

  const loadPrompt = useCallback(async (name: string) => {
    setIsLoading(true)
    try {
      const resultAction = await dispatch(fetchPromptContentAction({ name }))
      if (fetchPromptContentAction.fulfilled.match(resultAction)) {
        setContent(resultAction.payload.content ?? '')
        setActiveName(name)
      } else {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ РїСЂРѕРјРїС‚')
      }
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось загрузить промпт')
    } finally {
      setIsLoading(false)
    }
  }, [dispatch])

  const handleSave = async () => {
    if (!activeName) {
      return
    }

    setIsSaving(true)
    try {
      const payload: UpdatePromptRequest = { content }
      const resultAction = await dispatch(updatePromptContentAction({ name: activeName, payload }))
      if (!updatePromptContentAction.fulfilled.match(resultAction)) {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РїСЂРѕРјРїС‚')
        return
      }
      setSuccessMessage('Промпт сохранён.')
      await refreshFiles()
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось сохранить промпт')
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    if (!isAdminUser(user)) {
      return
    }
    refreshFiles()
  }, [refreshFiles, user])

  useEffect(() => {
    if (!activeName) {
      return
    }
    void loadPrompt(activeName)
  }, [activeName, loadPrompt])

  useEffect(() => {
    if (!successMessage) {
      return
    }

    const timeoutId = window.setTimeout(() => setSuccessMessage(null), 2500)
    return () => window.clearTimeout(timeoutId)
  }, [successMessage])

  if (!isAdminUser(user)) {
    return <Navigate to={AppRoute.Main} replace />
  }

  return (
    <div className="page">
      <AdminShell
        title="Промпты"
        subtitle="Редактирование текстовых промптов из backend (overrides сохраняются на диск)."
      >
        {successMessage ? (
          <Alert
            type="success"
            message={successMessage}
            showIcon
            style={{ marginBottom: 12 }}
          />
        ) : null}

        <div className="admin-prompts-page__layout">
          <aside className="admin-prompts-page__list" aria-label="Список промптов">
            {files.length === 0 && !isLoading ? (
              <div style={{ padding: 12, color: '#64748b' }}>Промпты не найдены.</div>
            ) : (
              files.map((file) => (
                <button
                  key={file.name}
                  type="button"
                  className={`admin-prompts-page__list-item${file.name === activeName ? ' admin-prompts-page__list-item--active' : ''}`}
                  onClick={() => void loadPrompt(file.name)}
                  disabled={isLoading}
                >
                  <div className="admin-prompts-page__name">
                    <span>{file.name}</span>
                    {file.has_override ? <span className="admin-prompts-page__badge">override</span> : null}
                  </div>
                </button>
              ))
            )}
          </aside>

          <section className="admin-prompts-page__editor" aria-label="Редактор промпта">
            <div className="admin-prompts-page__editor-head">
              <h2 className="admin-prompts-page__editor-title">
                {activeFile ? activeFile.name : 'Выберите промпт'}
              </h2>

              <button
                type="button"
                className="admin-page__button admin-page__button--primary"
                onClick={() => void handleSave()}
                disabled={!activeName || isLoading || isSaving}
              >
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>

            <textarea
              className="admin-prompts-page__textarea"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={activeName ? 'Введите текст промпта...' : 'Выберите промпт слева'}
              spellCheck={false}
              disabled={!activeName || isLoading}
            />
          </section>
        </div>
      </AdminShell>
    </div>
  )
}

export default AdminPromptsPage
