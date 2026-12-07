<template>
    <div class="workspace-page">
        <plan-selector :username="username" />
    </div>
</template>

<script>
export default {
    name: 'PlansPage',
    computed: {
        username() { return typeof this.$route.query.username === 'string' ? this.$route.query.username : '' },
    },
}
</script>
