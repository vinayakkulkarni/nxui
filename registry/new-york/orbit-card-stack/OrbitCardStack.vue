<script lang="ts">
  const defaultItems = [
    {
      name: 'Mira Vale',
      role: 'Creative Lead',
      description:
        'Shapes visual systems with enough restraint to feel expensive and enough edge to be remembered.',
      accent: '#f8d66d',
      initials: 'MV',
      stat: 'Identity',
    },
    {
      name: 'Noor Kade',
      role: 'Product Strategy',
      description:
        'Turns loose ideas into sharp product moves, crisp priorities, and launchable experiences.',
      accent: '#78dcca',
      initials: 'NK',
      stat: 'Roadmap',
    },
    {
      name: 'Ari Chen',
      role: 'Founder',
      description:
        'Sets the taste bar, protects the details, and keeps the whole team pointed at the same high signal.',
      accent: '#f3f1ea',
      initials: 'AC',
      stat: 'Vision',
    },
    {
      name: 'Sana Holt',
      role: 'Frontend Engineer',
      description:
        'Builds the motion, polish, and interface texture that make the product feel calm under pressure.',
      accent: '#b9a7ff',
      initials: 'SH',
      stat: 'Motion',
    },
    {
      name: 'Ezra Moon',
      role: 'Operations',
      description:
        'Keeps the machine quiet, the handoffs clean, and the team moving without pointless friction.',
      accent: '#ff9d77',
      initials: 'EM',
      stat: 'Systems',
    },
  ];
</script>

<script setup lang="ts">
  import { motion } from 'motion-v';
  import { useMediaQuery } from '@vueuse/core';
  import { cn } from '~/lib/utils';
  import type { OrbitStackItem } from './types';
  import OrbitCardStackPortrait from './OrbitCardStackPortrait.vue';

  function clampIndex(index: number, length: number): number {
    return Math.min(Math.max(index, 0), Math.max(length - 1, 0));
  }

  const props = withDefaults(
    defineProps<{
      items?: OrbitStackItem[];
      defaultActiveIndex?: number;
      spread?: number;
      lift?: number;
      class?: string;
      cardClass?: string;
    }>(),
    {
      items: () => defaultItems,
      defaultActiveIndex: 2,
      spread: 168,
      lift: 34,
      class: '',
      cardClass: '',
    },
  );

  const emit = defineEmits<{
    activeChange: [item: OrbitStackItem, index: number];
  }>();

  const shouldReduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const safeItems = computed(() =>
    props.items.length ? props.items : defaultItems,
  );
  const defaultIndex = computed(() =>
    clampIndex(props.defaultActiveIndex, safeItems.value.length),
  );
  const center = computed(() => (safeItems.value.length - 1) / 2);

  const expanded = ref(false);
  const activeIndex = ref(defaultIndex.value);
  const raisedIndex = ref(defaultIndex.value);

  const raiseTimeoutRef = ref<ReturnType<typeof setTimeout> | null>(null);
  const collapseTimeoutRef = ref<ReturnType<typeof setTimeout> | null>(null);

  const transition = computed(() =>
    shouldReduceMotion.value
      ? { duration: 0.01 }
      : { type: 'spring' as const, stiffness: 350, damping: 30, mass: 0.7 },
  );

  const cardLayouts = computed(() =>
    safeItems.value.map((_, index) => {
      const fromCenter = index - center.value;
      const collapsedFromActive = index - defaultIndex.value;
      const expandedRotate = fromCenter * 8.5;
      return {
        collapsed: {
          x: collapsedFromActive * 10,
          y: Math.abs(collapsedFromActive) * 5,
          rotate: collapsedFromActive * 2.8,
        },
        expanded: {
          x: fromCenter * props.spread,
          y:
            Math.abs(fromCenter) * 30 +
            Math.max(0, Math.abs(fromCenter) - 1) * 10,
          rotate: expandedRotate,
        },
      };
    }),
  );

  function activateCard(item: OrbitStackItem, index: number) {
    activeIndex.value = index;
    emit('activeChange', item, index);
    if (raiseTimeoutRef.value) clearTimeout(raiseTimeoutRef.value);
    raiseTimeoutRef.value = setTimeout(
      () => {
        raisedIndex.value = index;
      },
      shouldReduceMotion.value ? 0 : 45,
    );
  }

  function scheduleCollapse() {
    if (collapseTimeoutRef.value) clearTimeout(collapseTimeoutRef.value);
    collapseTimeoutRef.value = setTimeout(() => {
      expanded.value = false;
      activeIndex.value = defaultIndex.value;
      raisedIndex.value = defaultIndex.value;
    }, 80);
  }

  function cancelCollapse() {
    if (collapseTimeoutRef.value) {
      window.clearTimeout(collapseTimeoutRef.value);
      collapseTimeoutRef.value = null;
    }
  }

  function getCardStyle(index: number) {
    const raised = raisedIndex.value === index;
    const zIndex = raised
      ? 80
      : expanded.value
        ? 50 - Math.abs(index - raisedIndex.value)
        : 50 - Math.abs(index - defaultIndex.value);
    return { zIndex };
  }

  function getCardAnimate(index: number) {
    const itemLayout =
      cardLayouts.value[index] ?? cardLayouts.value[defaultIndex.value]!;
    const layout = expanded.value ? itemLayout.expanded : itemLayout.collapsed;
    const active = activeIndex.value === index;
    return {
      x: `calc(-50% + ${layout.x}px)`,
      y: `calc(-50% + ${layout.y - (active && expanded.value ? props.lift : 0)}px)`,
      rotate: layout.rotate,
      scale: expanded.value ? 0.985 : 0.97,
    };
  }

  onBeforeUnmount(() => {
    if (raiseTimeoutRef.value) {
      window.clearTimeout(raiseTimeoutRef.value);
      raiseTimeoutRef.value = null;
    }
    if (collapseTimeoutRef.value) {
      window.clearTimeout(collapseTimeoutRef.value);
      collapseTimeoutRef.value = null;
    }
  });
</script>

<template>
  <div
    :class="
      cn(
        'relative flex min-h-full w-full items-center justify-center overflow-hidden p-8',
        props.class,
      )
    "
  >
    <div class="relative h-117.5 w-full max-w-245">
      <component
        :is="motion.article"
        v-for="(item, index) in safeItems"
        :key="`${item.name}-${index}`"
        :class="
          cn(
            'orbit-card absolute left-1/2 top-1/2 w-[min(78vw,21rem)] origin-bottom cursor-pointer rounded-[1.9rem] border border-black/10 p-4 outline-none',
            props.cardClass,
          )
        "
        :style="getCardStyle(index)"
        :animate="getCardAnimate(index)"
        :transition="transition"
        tabindex="0"
        @mouseenter="
          cancelCollapse();
          expanded = true;
          activateCard(item, index);
        "
        @mouseleave="scheduleCollapse"
        @focus="
          expanded = true;
          activateCard(item, index);
        "
      >
        <div class="relative">
          <OrbitCardStackPortrait :item="item" />
          <div
            class="orbit-ink-fill absolute right-3 top-3 flex size-11 items-center justify-center rounded-full text-white shadow-lg shadow-black/20"
          >
            <Icon name="lucide:arrow-up-right" class="size-4" />
          </div>
        </div>
        <div class="px-2 pb-2 pt-6">
          <div>
            <p
              class="orbit-muted text-xs font-semibold uppercase tracking-[0.18em]"
            >
              {{ item.role }}
            </p>
            <h3
              class="orbit-name mt-2 text-[2rem] font-semibold leading-none tracking-[-0.04em]"
            >
              {{ item.name }}
            </h3>
          </div>
          <p
            class="orbit-copy mt-4 max-w-68 text-[0.98rem] font-medium leading-[1.42] tracking-[-0.01em]"
          >
            {{ item.description }}
          </p>
          <div class="mt-5 border-t border-black/10 pt-4">
            <span
              class="orbit-muted text-xs font-bold uppercase tracking-[0.2em]"
            >
              {{ item.stat ?? 'Profile' }}
            </span>
          </div>
        </div>
      </component>
    </div>
  </div>
</template>

<style scoped>
  .orbit-card {
    background-color: #e9e6df;
    color: #141414;
  }

  .orbit-card:focus-visible {
    box-shadow:
      0 0 0 2px #fff,
      0 0 0 4px oklch(14.1% 0.005 285.823 / 0.2);
  }

  .orbit-ink-fill {
    background-color: oklch(14.1% 0.005 285.823);
  }

  .orbit-name {
    color: oklch(14.1% 0.005 285.823);
  }

  .orbit-muted {
    color: oklch(55.2% 0.016 285.938);
  }

  .orbit-copy {
    color: oklch(37% 0.013 285.805);
  }
</style>
