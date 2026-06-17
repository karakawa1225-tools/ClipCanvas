import { useCallback, useMemo, useRef, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { ClipList } from './components/ClipList'
import { DashboardPage } from './components/DashboardPage'
import { DetailPanel } from './components/DetailPanel'
import { SettingsPage } from './components/SettingsPage'
import { GuidePage } from './components/GuidePage'
import { Sidebar } from './components/Sidebar'
import { useAppShortcuts, useGlobalShortcuts } from './hooks/useAppShortcuts'
import { useClipboardItems } from './hooks/useClipboardItems'
import { useSettings } from './hooks/useSettings'
import { buildClipNumberMap } from './lib/clipNumbers'
import { getElectronAPI } from './lib/electron'
import { filterItemsBySearch, type NavFilter } from './lib/utils'
import type { AppPage, ShortcutAction } from './types/settings'

const FILTER_LABELS: Record<NavFilter, string> = {
  home: 'すべて',
  text: 'テキスト',
  media: 'メディア',
  code: 'コード',
}

function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard')
  const [activeFilter, setActiveFilter] = useState<NavFilter>('home')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingContentId, setEditingContentId] = useState<string | null>(null)
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [isSavingTitle, setIsSavingTitle] = useState(false)
  const [isSavingContent, setIsSavingContent] = useState(false)
  const [titleSaveError, setTitleSaveError] = useState<string | null>(null)
  const [createClipType, setCreateClipType] = useState<'auto' | 'text' | 'code'>('auto')
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const { settings, updateSettings } = useSettings()
  const workspaceFilter = activePage === 'workspace' ? activeFilter : 'home'
  const { items, loading, error, updateItem } = useClipboardItems(workspaceFilter)
  const { items: allItems, loading: allLoading } = useClipboardItems('home')

  const clipNumbers = useMemo(() => buildClipNumberMap(allItems), [allItems])

  const filteredItems = useMemo(
    () => filterItemsBySearch(items, searchQuery),
    [items, searchQuery],
  )

  const selectedItem = useMemo(() => {
    if (isCreating) return null
    if (selectedId) {
      const found = filteredItems.find((item) => item.id === selectedId)
      if (found) return found
      const fromAll = items.find((item) => item.id === selectedId)
      if (fromAll) return fromAll
      const fromHome = allItems.find((item) => item.id === selectedId)
      if (fromHome) return fromHome
    }
    return filteredItems[0] ?? null
  }, [filteredItems, items, allItems, selectedId, isCreating])

  const resetContentEdit = useCallback(() => {
    setEditingContentId(null)
    setEditContent('')
    setIsSavingContent(false)
  }, [])

  const resetTitleEdit = useCallback(() => {
    setEditingTitleId(null)
    setEditTitle('')
    setIsSavingTitle(false)
    setTitleSaveError(null)
  }, [])

  const resetAllEdit = useCallback(() => {
    resetContentEdit()
    resetTitleEdit()
    setIsCreating(false)
    setCreateClipType('auto')
  }, [resetContentEdit, resetTitleEdit])

  const handleFilterChange = (filter: NavFilter) => {
    setActivePage('workspace')
    setActiveFilter(filter)
    setSelectedId(null)
    setSearchQuery('')
    resetAllEdit()
  }

  const handleOpenDashboard = useCallback(() => {
    setActivePage('dashboard')
    resetAllEdit()
  }, [resetAllEdit])

  const handleOpenWorkspace = useCallback(() => {
    setActivePage('workspace')
    setActiveFilter('home')
  }, [])

  const handleSelectFromDashboard = useCallback((id: string) => {
    setActivePage('workspace')
    setActiveFilter('home')
    setSelectedId(id)
    resetAllEdit()
  }, [resetAllEdit])

  const handleSelect = (id: string) => {
    if (isCreating || editingContentId || editingTitleId) {
      resetAllEdit()
    }
    setSelectedId(id)
  }

  const handleCreateNew = useCallback(() => {
    setActivePage('workspace')
    resetAllEdit()
    setIsCreating(true)
    setSelectedId(null)
    setEditTitle('')
    setEditContent('')
  }, [resetAllEdit])

  const handleEdit = (id: string) => {
    const item = allItems.find((entry) => entry.id === id) ?? items.find((entry) => entry.id === id)
    if (!item || item.type === 'image') {
      return
    }

    resetAllEdit()
    setActivePage('workspace')
    setSelectedId(id)
    setEditingContentId(id)
    setEditContent(item.content)
  }

  const handleStartTitleEdit = () => {
    const target = selectedItem
    if (!target) return
    resetContentEdit()
    setTitleSaveError(null)
    setEditingTitleId(target.id)
    setEditTitle(target.title ?? '')
    if (!selectedId) {
      setSelectedId(target.id)
    }
  }

  const handleCancelTitleEdit = () => {
    resetTitleEdit()
  }

  const handleSaveTitle = async () => {
    const api = getElectronAPI()
    const targetId = editingTitleId ?? selectedItem?.id

    if (!api) {
      setTitleSaveError('Electron API が利用できません。npm run dev で再起動してください。')
      return
    }

    if (typeof api.updateClipboardTitle !== 'function') {
      setTitleSaveError('タイトル保存機能が読み込まれていません。npm run dev を再起動してください。')
      return
    }

    if (!targetId) {
      setTitleSaveError('保存対象が見つかりません。')
      return
    }

    setIsSavingTitle(true)
    setTitleSaveError(null)
    try {
      const updated = await api.updateClipboardTitle(targetId, editTitle)
      if (!updated) {
        setTitleSaveError('タイトルの保存に失敗しました。')
        return
      }

      updateItem(updated)
      resetTitleEdit()
      setSelectedId(updated.id)
    } catch {
      setTitleSaveError('タイトルの保存中にエラーが発生しました。')
    } finally {
      setIsSavingTitle(false)
    }
  }

  const handleSaveContent = async () => {
    const api = getElectronAPI()
    if (!api || !editContent.trim()) {
      return
    }

    setIsSavingContent(true)
    try {
      if (isCreating) {
        const created = await api.createClipboardItem({
          title: editTitle,
          content: editContent,
          copyToClipboard: true,
          type: createClipType === 'auto' ? undefined : createClipType,
        })
        if (created) {
          resetAllEdit()
          setSelectedId(created.id)
        }
        return
      }

      if (!editingContentId) return

      const updated = await api.updateClipboardContent(editingContentId, editContent)
      if (updated) {
        updateItem(updated)
        resetContentEdit()
        setSelectedId(updated.id)
      }
    } finally {
      setIsSavingContent(false)
    }
  }

  const handleDelete = useCallback(async (id: string) => {
    const api = getElectronAPI()
    if (!api) return

    await api.deleteClipboardItem(id)

    if (editingContentId === id || editingTitleId === id || isCreating) {
      resetAllEdit()
    }
    if (selectedId === id) {
      setSelectedId(null)
    }
  }, [editingContentId, editingTitleId, isCreating, resetAllEdit, selectedId])

  const handleCopySelected = useCallback(() => {
    const api = getElectronAPI()
    const target = selectedItem ?? allItems[0]
    if (!api || !target) return
    void api.copyToClipboard(target.id)
  }, [selectedItem, allItems])

  const handlePasteFromClipboard = useCallback(async () => {
    const api = getElectronAPI()
    if (!api) return

    const text = (await api.readSystemClipboardText()).trim()
    if (!text) return

    const created = await api.createClipboardItem({
      content: text,
      copyToClipboard: false,
    })
    if (!created) return

    setActivePage('workspace')
    resetAllEdit()
    setSelectedId(created.id)
  }, [resetAllEdit])

  const handleFocusSearch = useCallback(() => {
    setActivePage('workspace')
    requestAnimationFrame(() => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    })
  }, [])

  const handleOpenSettings = useCallback(() => {
    setActivePage((current) => (current === 'settings' ? 'dashboard' : 'settings'))
  }, [])

  const handleOpenGuide = useCallback(() => {
    setActivePage((current) => (current === 'guide' ? 'dashboard' : 'guide'))
  }, [])

  const handleGoHome = useCallback(() => {
    setActivePage('workspace')
    setActiveFilter('home')
    setSelectedId(null)
    setSearchQuery('')
    resetAllEdit()
  }, [resetAllEdit])

  const handleShortcutAction = useCallback(
    (action: ShortcutAction) => {
      switch (action) {
        case 'openSettings':
          handleOpenSettings()
          break
        case 'openGuide':
          handleOpenGuide()
          break
        case 'goBack':
          if (activePage !== 'workspace' && activePage !== 'dashboard') {
            setActivePage('dashboard')
          } else if (activePage === 'workspace' && (editingContentId || editingTitleId || isCreating)) {
            resetAllEdit()
          } else if (activePage === 'workspace') {
            setActivePage('dashboard')
          }
          break
        case 'newClip':
          handleCreateNew()
          break
        case 'focusSearch':
          if (activePage !== 'workspace') return
          handleFocusSearch()
          break
        case 'copySelected':
          handleCopySelected()
          break
        case 'pasteFromClipboard':
          if (activePage !== 'workspace') {
            setActivePage('workspace')
          }
          void handlePasteFromClipboard()
          break
        case 'deleteSelected':
          if (activePage !== 'workspace' || !selectedItem) return
          void handleDelete(selectedItem.id)
          break
        case 'goHome':
          handleGoHome()
          break
        case 'showApp':
          break
      }
    },
    [
      activePage,
      editingContentId,
      editingTitleId,
      isCreating,
      handleOpenSettings,
      handleOpenGuide,
      resetAllEdit,
      handleCreateNew,
      handleFocusSearch,
      handleCopySelected,
      handlePasteFromClipboard,
      selectedItem,
      handleDelete,
      handleGoHome,
    ],
  )

  useAppShortcuts(settings.shortcuts, handleShortcutAction)
  useGlobalShortcuts(settings.shortcuts, handleShortcutAction)

  const mainContent =
    activePage === 'settings' ? (
      <SettingsPage
        settings={settings}
        onChange={updateSettings}
        onBack={() => setActivePage('dashboard')}
      />
    ) : activePage === 'guide' ? (
      <GuidePage
        onBack={() => setActivePage('dashboard')}
        onStart={() => setActivePage('workspace')}
        onOpenSettings={() => setActivePage('settings')}
      />
    ) : activePage === 'dashboard' ? (
      <DashboardPage
        items={allItems}
        loading={allLoading}
        onCreateNew={handleCreateNew}
        onCopySelected={handleCopySelected}
        onOpenWorkspace={handleOpenWorkspace}
        onSelectItem={handleSelectFromDashboard}
      />
    ) : (
      <main className="flex min-w-0 flex-1">
        <ClipList
          items={filteredItems}
          selectedId={isCreating ? null : selectedItem?.id ?? null}
          editingId={editingContentId}
          onSelect={handleSelect}
          onEdit={handleEdit}
          onDelete={(id) => void handleDelete(id)}
          onCreateNew={handleCreateNew}
          filterLabel={FILTER_LABELS[activeFilter]}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalCount={items.length}
          searchInputRef={searchInputRef}
          clipNumbers={clipNumbers}
        />
        <DetailPanel
          item={selectedItem}
          isCreating={isCreating}
          isEditingContent={editingContentId !== null && selectedItem?.id === editingContentId}
          isEditingTitle={editingTitleId !== null}
          editTitle={editTitle}
          editContent={editContent}
          onEditTitleChange={setEditTitle}
          onEditContentChange={setEditContent}
          onStartTitleEdit={handleStartTitleEdit}
          onCancelTitleEdit={handleCancelTitleEdit}
          onSaveTitle={handleSaveTitle}
          onSaveContent={handleSaveContent}
          onCancelContentEdit={resetContentEdit}
          onCancelCreate={resetAllEdit}
          isSavingTitle={isSavingTitle}
          isSavingContent={isSavingContent}
          titleSaveError={titleSaveError}
          onCreateNew={handleCreateNew}
          createClipType={createClipType}
          onCreateClipTypeChange={setCreateClipType}
        />
      </main>
    )

  return (
    <div className="flex h-full flex-col bg-canvas-bg">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          activePage={activePage}
          activeFilter={activeFilter}
          onOpenDashboard={handleOpenDashboard}
          onFilterChange={handleFilterChange}
          onOpenGuide={handleOpenGuide}
          onOpenSettings={handleOpenSettings}
        />
        {mainContent}
      </div>
    </div>
  )
}

export default App
