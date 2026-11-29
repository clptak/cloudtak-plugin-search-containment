<!-- Coordinate entry in CloudTAK's formats; the app's component cannot be bundled -->
<template>
    <div class='py-1'>
        <label
            class='form-label'
            v-text='label'
        />
        <input
            v-model='text'
            type='text'
            class='form-control'
            :class='{ "is-invalid": problem }'
            @input='entry'
            @blur='sync'
        >
        <div
            v-if='problem'
            class='invalid-feedback d-block'
            v-text='problem'
        />
        <div class='d-flex flex-wrap pt-1'>
            <button
                v-for='option of modes'
                :key='option.value'
                type='button'
                class='btn btn-sm me-1'
                :class='option.value === mode ? "btn-primary" : "btn-ghost-secondary"'
                :title='option.title'
                @click='preferred = option.value'
                v-text='option.label'
            />
        </div>
    </div>
</template>

<script setup lang='ts'>
import { computed, ref, watch } from 'vue';
import {
    coordModesAt,
    formatCoordPair,
    parseCoordPair,
    validateCoordPair,
    type CoordMode
} from './coordinateFormat.ts';

const props = defineProps<{
    /** GeoJSON order: [lng, lat] */
    modelValue: number[];
    label: string;
    format?: string;
}>();

const emit = defineEmits<{ 'update:modelValue': [value: number[]] }>();

const preferred = ref((props.format || 'dd') as CoordMode);
const text = ref('');
const problem = ref('');
let typed: number[] | undefined;

const modes = computed(() => coordModesAt(props.modelValue[1], props.modelValue[0]));
const mode = computed<CoordMode>(() => {
    return modes.value.some((m) => m.value === preferred.value) ? preferred.value : modes.value[0].value;
});

function sync(): void {
    if (problem.value) return;
    text.value = formatCoordPair(props.modelValue[1], props.modelValue[0], mode.value);
}

function entry(): void {
    problem.value = validateCoordPair(text.value, mode.value);
    if (problem.value) return;

    const [lat, lng] = parseCoordPair(text.value, mode.value);
    typed = [lng, lat];
    emit('update:modelValue', typed);
}

// Reformat on an outside change (map pick) or a new format, not while typing
watch(() => props.modelValue, (value) => {
    if (typed && value[0] === typed[0] && value[1] === typed[1]) return;
    problem.value = '';
    sync();
});
watch(mode, () => {
    problem.value = '';
    sync();
}, { immediate: true });
</script>
