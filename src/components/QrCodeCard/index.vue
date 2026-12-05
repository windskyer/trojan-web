<template>
    <figure class="qr-display" :class="{ 'qr-display--payment': image }">
        <div class="qr-display__label">
            <svg-icon icon-class="qrcode" />
            <span>{{ label }}</span>
        </div>
        <div class="qr-display__frame">
            <div class="qr-display__paper">
                <img v-if="image" :src="image" :alt="imageAlt" class="qr-display__image" />
                <slot v-else />
            </div>
        </div>
        <figcaption v-if="hint" class="qr-display__hint">{{ hint }}</figcaption>
    </figure>
</template>

<script>
export default {
    name: 'QrCodeCard',
    props: {
        label: { type: String, required: true },
        hint: { type: String, default: '' },
        image: { type: String, default: '' },
        imageAlt: { type: String, default: '' },
    },
}
</script>

<style>
.qr-display {
    width: 100%;
    min-width: 0;
    margin: 0;
    padding: 20px 16px 18px;
    border: 1px solid #e8e0f3;
    border-radius: 18px;
    background: radial-gradient(ellipse at 50% 0, #eae0f980, transparent 70%), #f8f5fc;
    text-align: center;
}

.qr-display--payment { margin-bottom: 18px; }

.qr-display__label {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-bottom: 20px;
    color: #806799;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.5;
}

.qr-display__frame {
    position: relative;
    width: fit-content;
    max-width: 100%;
    margin: 0 auto;
    padding: 7px;
    background:
        linear-gradient(#bca7db, #bca7db) left top / 18px 2px,
        linear-gradient(#bca7db, #bca7db) left top / 2px 18px,
        linear-gradient(#bca7db, #bca7db) right top / 18px 2px,
        linear-gradient(#bca7db, #bca7db) right top / 2px 18px,
        linear-gradient(#bca7db, #bca7db) left bottom / 18px 2px,
        linear-gradient(#bca7db, #bca7db) left bottom / 2px 18px,
        linear-gradient(#bca7db, #bca7db) right bottom / 18px 2px,
        linear-gradient(#bca7db, #bca7db) right bottom / 2px 18px;
    background-repeat: no-repeat;
}

.qr-display__paper {
    max-width: 100%;
    padding: 16px;
    border: 1px solid #ede9f2;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 6px 18px #69528008;
    overflow: hidden;
}

.qr-display__paper canvas,
.qr-display__paper img {
    max-width: 100%;
    height: auto;
    vertical-align: middle;
}

.qr-display__image {
    display: block;
    width: 240px;
    object-fit: contain;
}

.qr-display .qr-display__hint {
    max-width: 280px;
    margin: 18px auto 0;
    color: #9b8da9;
    font-size: 12px;
    font-weight: 400;
    line-height: 1.7;
    word-break: normal;
    overflow-wrap: anywhere;
}

@media (max-width: 380px) {
    .qr-display { padding: 16px 10px; }
    .qr-display__paper { padding: 12px; }
}
</style>
