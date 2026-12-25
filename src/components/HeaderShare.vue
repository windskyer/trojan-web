<template>
    <PublicShare :brand="settings.docTitle || 'PP'" />
</template>

<script setup>
import { useSettingsStore } from '@/store/settings'

const settings = useSettingsStore()
</script>
