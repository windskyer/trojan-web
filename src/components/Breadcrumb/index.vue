<template>
    <el-breadcrumb class="app-breadcrumb" separator="/">
        <transition-group name="breadcrumb">
            <el-breadcrumb-item
                v-for="(item, index) in levelList"
                :key="item.path"
            >
                <span
                    v-if="
                        item.redirect === 'noRedirect' ||
                        index == levelList.length - 1
                    "
                    class="no-redirect"
                >
                    {{ generateTitle(item.meta.title) }}
                </span>
                <a v-else @click.prevent="handleLink(item)">{{
                    generateTitle(item.meta.title)
                }}</a>
            </el-breadcrumb-item>
        </transition-group>
    </el-breadcrumb>
</template>

<script>
export default {
    name: 'AppBreadcrumb',
    data() {
        return {
            levelList: null,
        }
    },
    watch: {
        $route() {
            this.getBreadcrumb()
        },
    },
    created() {
        this.getBreadcrumb()
    },
    methods: {
        generateTitle(title) {
            const hasKey = this.$t('route.' + title)
            if (hasKey) {
                const translatedTitle = this.$t('route.' + title)
                return translatedTitle
            }
            return title
        },
        getBreadcrumb() {
            // Only show titled routes in the current page's hierarchy.
            this.levelList = this.$route.matched.filter(
                (item) =>
                    item.meta &&
                    item.meta.title &&
                    item.meta.breadcrumb !== false,
            )
        },
        handleLink(item) {
            const { redirect, path } = item
            if (redirect) {
                this.$router.push(redirect)
                return
            }
            this.$router.push(path)
        },
    },
}
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
    display: inline-block;
    font-size: 14px;
    line-height: 50px;
    margin-left: 8px;

    .no-redirect {
        color: var(--el-text-color-secondary);
        cursor: text;
    }
}
</style>
