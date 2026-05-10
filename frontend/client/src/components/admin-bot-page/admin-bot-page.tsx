import { Alert, Form, Input, InputNumber, Modal, Popconfirm, Select, Table } from 'antd'
import { Navigate } from 'react-router-dom'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ColumnsType } from 'antd/es/table'
import AdminShell from '../admin-panel/admin-shell/admin-shell'
import LoadingSpinner from '../loading-spinner/loading-spinner'
import { AppRoute } from '../../const'
import { processErrorHandle } from '../../services/process-error-handle'
import { useAppDispatch, useAppSelector } from '../../hooks'
import {
  deleteBotFeatureAction,
  fetchBotFeaturesAction,
  fetchServiceFeatureWeightsAction,
  fetchServicesAction,
  saveServiceFeatureWeightsAction,
  upsertBotFeatureAction,
} from '../../store/api-actions'
import { getServices, getServicesLoading, getUserData } from '../../store/selectors'
import { isAdminUser } from '../../utils/routing'
import type { FeatureDto, FeatureUpsertPayload, ServiceFeatureWeightDto, ServiceFeatureWeightUpsertPayload } from '../../types/bot'
import './admin-bot-page.css'

type FeatureFormValues = FeatureUpsertPayload

function AdminBotPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(getUserData)
  const services = useAppSelector(getServices)
  const isServicesLoading = useAppSelector(getServicesLoading)

  const [features, setFeatures] = useState<FeatureDto[]>([])
  const [isFeaturesLoading, setIsFeaturesLoading] = useState(false)

  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null)
  const [serviceWeights, setServiceWeights] = useState<ServiceFeatureWeightDto[]>([])
  const [isWeightsLoading, setIsWeightsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'features' | 'weights'>('features')

  const [featureModalOpen, setFeatureModalOpen] = useState(false)
  const [editingFeature, setEditingFeature] = useState<FeatureDto | null>(null)
  const [featureForm] = Form.useForm<FeatureFormValues>()

  const refreshFeatures = useCallback(async () => {
    setIsFeaturesLoading(true)
    try {
      const resultAction = await dispatch(fetchBotFeaturesAction())
      if (fetchBotFeaturesAction.fulfilled.match(resultAction)) {
        setFeatures(resultAction.payload)
      } else {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ РїСЂРёР·РЅР°РєРё')
      }
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось загрузить признаки')
    } finally {
      setIsFeaturesLoading(false)
    }
  }, [dispatch])

  const refreshServiceWeights = useCallback(async (serviceId: number) => {
    setIsWeightsLoading(true)
    try {
      const resultAction = await dispatch(fetchServiceFeatureWeightsAction({ serviceId }))
      if (fetchServiceFeatureWeightsAction.fulfilled.match(resultAction)) {
        setServiceWeights(resultAction.payload)
      } else {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ РІРµСЃР°')
        setServiceWeights([])
      }
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось загрузить веса')
      setServiceWeights([])
    } finally {
      setIsWeightsLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    if (!isAdminUser(user)) {
      return
    }

    dispatch(fetchServicesAction())
    refreshFeatures()
  }, [dispatch, refreshFeatures, user])

  useEffect(() => {
    if (selectedServiceId == null) {
      setServiceWeights([])
      return
    }

    refreshServiceWeights(selectedServiceId)
  }, [refreshServiceWeights, selectedServiceId])

  const openCreateFeature = () => {
    setEditingFeature(null)
    featureForm.resetFields()
    setFeatureModalOpen(true)
  }

  const openEditFeature = (feature: FeatureDto) => {
    setEditingFeature(feature)
    featureForm.setFieldsValue({ code: feature.code, name: feature.name })
    setFeatureModalOpen(true)
  }

  const closeFeatureModal = () => {
    setFeatureModalOpen(false)
    setEditingFeature(null)
    featureForm.resetFields()
  }

  const handleSaveFeature = async () => {
    const values = await featureForm.validateFields()
    const payload: FeatureUpsertPayload = { code: values.code.trim(), name: values.name.trim() }

    try {
      if (editingFeature) {
        const resultAction = await dispatch(upsertBotFeatureAction({ featureId: editingFeature.id, payload }))
        if (!upsertBotFeatureAction.fulfilled.match(resultAction)) {
          processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РїСЂРёР·РЅР°Рє')
          return
        }
        setSuccessMessage('Признак обновлён.')
      } else {
        const resultAction = await dispatch(upsertBotFeatureAction({ payload }))
        if (!upsertBotFeatureAction.fulfilled.match(resultAction)) {
          processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РїСЂРёР·РЅР°Рє')
          return
        }
        setSuccessMessage('Признак создан.')
      }
      closeFeatureModal()
      await refreshFeatures()
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось сохранить признак')
    }
  }

  const handleDeleteFeature = async (featureId: number) => {
    try {
      const resultAction = await dispatch(deleteBotFeatureAction({ featureId }))
      if (!deleteBotFeatureAction.fulfilled.match(resultAction)) {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ СѓРґР°Р»РёС‚СЊ РїСЂРёР·РЅР°Рє')
        return
      }
      setSuccessMessage('Признак удалён.')
      await refreshFeatures()
      if (selectedServiceId != null) {
        await refreshServiceWeights(selectedServiceId)
      }
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось удалить признак')
    }
  }

  const allFeatureOptions = useMemo(() => (
    features.map((feature) => ({
      value: feature.id,
      label: `${feature.code} — ${feature.name}`,
    }))
  ), [features])

  const usedFeatureIds = useMemo(() => new Set(serviceWeights.map((item) => item.feature_id)), [serviceWeights])

  const availableToAdd = useMemo(
    () => allFeatureOptions.filter((option) => !usedFeatureIds.has(option.value)),
    [allFeatureOptions, usedFeatureIds],
  )

  const weightsColumns: ColumnsType<ServiceFeatureWeightDto> = [
    { title: 'Код', dataIndex: 'code', key: 'code' },
    { title: 'Название', dataIndex: 'name', key: 'name' },
    {
      title: 'Вес',
      dataIndex: 'weight',
      key: 'weight',
      width: 160,
      render: (_value, record) => (
        <InputNumber
          min={1}
          value={record.weight}
          onChange={(value) => {
            const nextWeight = typeof value === 'number' ? value : 1
            setServiceWeights((prev) =>
              prev.map((item) => item.feature_id === record.feature_id ? { ...item, weight: nextWeight } : item),
            )
          }}
        />
      ),
    },
    {
      title: '',
      key: 'actions',
      width: 80,
      render: (_value, record) => (
        <button
          type="button"
          className="admin-page__button admin-page__button--danger admin-bot-page__inline-button"
          onClick={() => setServiceWeights((prev) => prev.filter((item) => item.feature_id !== record.feature_id))}
        >
          Убрать
        </button>
      ),
    },
  ]

  const handleAddFeatureToService = (featureId: number) => {
    const feature = features.find((item) => item.id === featureId)
    if (!feature) {
      return
    }

    setServiceWeights((prev) => [
      ...prev,
      { feature_id: feature.id, code: feature.code, name: feature.name, weight: 1 },
    ])
  }

  const handleSaveServiceWeights = async () => {
    if (selectedServiceId == null) {
      return
    }

    const payload: ServiceFeatureWeightUpsertPayload[] = serviceWeights.map((item) => ({
      feature_id: item.feature_id,
      weight: item.weight,
    }))

    try {
      const resultAction = await dispatch(saveServiceFeatureWeightsAction({ serviceId: selectedServiceId, payload }))
      if (!saveServiceFeatureWeightsAction.fulfilled.match(resultAction)) {
        processErrorHandle(resultAction.payload ?? 'РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РІРµСЃР°')
        return
      }
      setSuccessMessage('Веса сохранены.')
      await refreshServiceWeights(selectedServiceId)
    } catch (error) {
      processErrorHandle(error instanceof Error ? error.message : 'Не удалось сохранить веса')
    }
  }

  const featureColumns: ColumnsType<FeatureDto> = [
    { title: 'Код', dataIndex: 'code', key: 'code' },
    { title: 'Название', dataIndex: 'name', key: 'name' },
    {
      title: '',
      key: 'actions',
      width: 180,
      render: (_value, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="admin-page__button admin-page__button--ghost admin-bot-page__inline-button"
            onClick={() => openEditFeature(record)}
          >
            Изменить
          </button>
          <Popconfirm
            title="Удалить признак?"
            description="Если признак привязан к услугам, связи удалятся автоматически."
            okText="Удалить"
            cancelText="Отмена"
            onConfirm={() => handleDeleteFeature(record.id)}
          >
            <button
              type="button"
              className="admin-page__button admin-page__button--danger admin-bot-page__inline-button"
            >
              Удалить
            </button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  if (!user || isServicesLoading) {
    return <LoadingSpinner />
  }

  if (!isAdminUser(user)) {
    return <Navigate to={AppRoute.Profile} />
  }

  return (
    <div className="admin-bot-page">
      <AdminShell
        title="Настройки бота"
        subtitle="Управляйте признаками (симптомами) и весами связи «услуга ↔ признак», чтобы бот рекомендовал нужные услуги."
      >
        {successMessage && (
          <Alert
            type="success"
            showIcon
            message={successMessage}
            closable
            onClose={() => setSuccessMessage(null)}
            style={{ marginBottom: 12 }}
          />
        )}

        <div className="admin-bot-page__tabs" role="tablist" aria-label="Настройки бота">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'features'}
            className={`admin-page__button ${activeTab === 'features' ? 'admin-page__button--primary' : 'admin-page__button--ghost'}`}
            onClick={() => setActiveTab('features')}
          >
            Признаки (симптомы)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'weights'}
            className={`admin-page__button ${activeTab === 'weights' ? 'admin-page__button--primary' : 'admin-page__button--ghost'}`}
            onClick={() => setActiveTab('weights')}
          >
            Связи и веса
          </button>
        </div>

        {activeTab === 'features' ? (
          <section className="admin-page__panel">
            <div className="admin-page__panel-head">
              <div>
                <h2 className="admin-page__panel-title">Признаки</h2>
                <p className="admin-page__panel-text">Код лучше делать латиницей (например: VOMITING).</p>
              </div>

              <button
                type="button"
                className="admin-page__button admin-page__button--primary"
                onClick={openCreateFeature}
              >
                Добавить признак
              </button>
            </div>

            <Table
              rowKey="id"
              loading={isFeaturesLoading}
              dataSource={features}
              columns={featureColumns}
              pagination={{ pageSize: 10 }}
            />
          </section>
        ) : (
          <section className="admin-page__panel admin-bot-page__weights-table">
            <div className="admin-page__panel-head">
              <div>
                <h2 className="admin-page__panel-title">Связи «услуга ↔ признак»</h2>
                <p className="admin-page__panel-text">Выбери услугу и настрой признаки и их веса.</p>
              </div>

              <button
                type="button"
                className="admin-page__button admin-page__button--primary"
                disabled={selectedServiceId == null || isWeightsLoading}
                onClick={handleSaveServiceWeights}
              >
                Сохранить
              </button>
            </div>

            <div className="admin-bot-page__toolbar">
              <div className="admin-bot-page__toolbar-left">
                <Select
                  style={{ width: 340 }}
                  placeholder="Выберите услугу"
                  value={selectedServiceId ?? undefined}
                  options={services.map((service) => ({ value: service.id, label: service.name }))}
                  onChange={(value) => setSelectedServiceId(value)}
                />

                <Select
                  style={{ width: 420 }}
                  placeholder="Добавить признак к услуге"
                  value={undefined}
                  disabled={selectedServiceId == null}
                  options={availableToAdd}
                  onChange={(value) => handleAddFeatureToService(value)}
                  showSearch
                  optionFilterProp="label"
                />
              </div>
            </div>

            {selectedServiceId == null ? (
              <p className="admin-bot-page__muted">Выбери услугу, чтобы настроить признаки и веса.</p>
            ) : (
              <Table
                rowKey="feature_id"
                loading={isWeightsLoading}
                dataSource={serviceWeights}
                columns={weightsColumns}
                pagination={false}
              />
            )}
          </section>
        )}
      </AdminShell>

      <Modal
        open={featureModalOpen}
        onCancel={closeFeatureModal}
        title={editingFeature ? 'Редактировать признак' : 'Добавить признак'}
        footer={[
          <button
            key="cancel"
            type="button"
            className="admin-page__button admin-page__button--ghost"
            onClick={closeFeatureModal}
          >
            Отмена
          </button>,
          <button
            key="ok"
            type="button"
            className="admin-page__button admin-page__button--primary"
            onClick={() => void handleSaveFeature()}
          >
            Сохранить
          </button>,
        ]}
        destroyOnClose
      >
        <Form layout="vertical" form={featureForm}>
          <Form.Item
            label="Код"
            name="code"
            rules={[{ required: true, message: 'Введите код' }]}
          >
            <Input placeholder="Например: VOMITING" />
          </Form.Item>
          <Form.Item
            label="Название"
            name="name"
            rules={[{ required: true, message: 'Введите название' }]}
          >
            <Input placeholder="Например: Рвота" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default AdminBotPage
