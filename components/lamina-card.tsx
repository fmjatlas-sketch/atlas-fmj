useEffect(() => {
    const sync = () => setSaved(getSavedLaminaIds().includes(lamina.id))
    sync()
    window.addEventListener('atlas-fmj-progress-change', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('atlas-fmj-progress-change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [lamina.id])
