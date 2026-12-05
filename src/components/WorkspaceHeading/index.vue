<template>
    <header class="workspace-heading">
        <span class="workspace-eyebrow">{{ labels[section] }}</span>
        <h1>{{ $t(`workspace.${section}.title`) }}</h1>
        <p>{{ $t(`workspace.${section}.subtitle`) }}</p>
    </header>
</template>

<script>
export default {
    name: 'WorkspaceHeading',
    props: { section: { type: String, required: true } },
    setup() {
        return { labels: { management: 'SERVICE MANAGEMENT', users: 'USER MANAGEMENT', analytics: 'VISITOR INSIGHTS', profile: 'YOUR ACCOUNT' } }
    },
}
</script>
