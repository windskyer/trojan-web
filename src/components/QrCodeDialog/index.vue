<template>
    <el-dialog
        class="workspace-dialog qr-share-dialog"
        :model-value="modelValue"
        :title="$t('qrCode.title')"
        width="400px"
        align-center
        append-to-body
        destroy-on-close
        @update:model-value="$emit('update:modelValue', $event)"
        @opened="renderQRCode"
        @closed="handleClosed"
    >
        <p class="qr-share-dialog__description">{{ $t('qrCode.description') }}</p>
        <qr-code-card :label="linkType" :hint="$t('qrCode.scanHint')">
            <div class="qr-share-dialog__code">
                <div v-show="!renderError" ref="qrcode" class="qr-share-dialog__render"></div>
                <p v-if="renderError" class="qr-share-dialog__error" role="status">{{ $t('qrCode.renderError') }}</p>
            </div>
        </qr-code-card>
        <template #footer>
            <div class="qr-share-dialog__actions">
                <el-button @click="$emit('update:modelValue', false)">{{ $t('qrCode.done') }}</el-button>
                <el-button type="primary" :icon="copied ? Check : CopyDocument" :disabled="!value" @click="copyLink">
                    {{ copied ? $t('qrCode.copied') : $t('qrCode.copyLink') }}
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script>
import QrCodeCard from '@/components/QrCodeCard'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import QRCode from 'easyqrcodejs'

export default {
    name: 'QrCodeDialog',
    components: { QrCodeCard },
    props: {
        modelValue: { type: Boolean, default: false },
        value: { type: String, default: '' },
    },
    emits: ['update:modelValue', 'closed'],
    setup() { return { Check, CopyDocument } },
    data() { return { copied: false, renderError: false } },
    computed: {
        linkType() {
            const protocol = this.value.match(/^([a-z][a-z0-9+.-]*):/i)?.[1]
            if (/^https?$/i.test(protocol || '')) return this.$t('qrCode.subscription')
            return protocol ? protocol.toUpperCase() : this.$t('qrCode.node')
        },
    },
    watch: {
        value() {
            this.copied = false
            if (this.modelValue) this.renderQRCode()
        },
    },
    methods: {
        renderQRCode() {
            this.$nextTick(() => {
                const target = this.$refs.qrcode
                if (!target || !this.modelValue) return
                target.innerHTML = ''
                this.renderError = false
                if (!this.value) return
                try {
                    new QRCode(target, {
                        text: this.value,
                        width: 240,
                        height: 240,
                        colorDark: '#242033',
                        colorLight: '#ffffff',
                        correctLevel: QRCode.CorrectLevel.M,
                        quietZone: 16,
                        quietZoneColor: '#ffffff',
                    })
                } catch {
                    target.innerHTML = ''
                    this.renderError = true
                }
            })
        },
        async copyLink() {
            if (!this.value) return
            const value = this.value
            try {
                await navigator.clipboard.writeText(value)
                if (this.modelValue && this.value === value) this.copied = true
            } catch {
                if (this.modelValue && this.value === value) this.$message.error(this.$t('user.info.copyFail'))
            }
        },
        handleClosed() {
            if (this.$refs.qrcode) this.$refs.qrcode.innerHTML = ''
            this.copied = false
            this.renderError = false
            this.$emit('closed')
        },
    },
}
</script>

<style>
.qr-share-dialog.workspace-dialog.el-dialog {
    max-width: calc(100vw - 24px);
    padding: 24px;
    border-radius: 22px;
}

.qr-share-dialog.workspace-dialog .el-dialog__header {
    padding: 0 28px 0 0;
    border: 0;
}

.qr-share-dialog.workspace-dialog .el-dialog__title {
    font-size: 20px;
    font-weight: 650;
    color: #604780;
}

.qr-share-dialog .el-dialog__headerbtn { top: 17px; right: 15px; }
.qr-share-dialog .el-dialog__headerbtn .el-dialog__close { color: #a092b1; }
.qr-share-dialog.workspace-dialog .el-dialog__body { padding: 10px 0 0; }

.qr-share-dialog__description {
    margin: 0 0 20px;
    color: #9b8da9;
    font-size: 12px;
    line-height: 1.8;
}

.qr-share-dialog__code {
    display: grid;
    place-items: center;
    width: 240px;
    max-width: 100%;
    aspect-ratio: 1;
}

.qr-share-dialog__render { width: 100%; max-width: 240px; }
.qr-share-dialog__error { margin: 0; color: #9b8da9; font-size: 12px; line-height: 1.8; }
.qr-share-dialog.workspace-dialog .el-dialog__footer { margin-top: 20px; padding: 0; border: 0; }
.qr-share-dialog__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.qr-share-dialog__actions .el-button { margin: 0; min-width: 0; padding-inline: 12px; }
.qr-share-dialog__actions .el-button + .el-button { margin-left: 0; }

@media (max-width: 380px) {
    .qr-share-dialog.workspace-dialog.el-dialog { padding: 20px; }
}
</style>
