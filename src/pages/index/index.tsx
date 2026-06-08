import { useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { Task, Frequency, FREQUENCY_LABELS } from '../../types/task';
import { loadTasks, toggleTask } from '../../utils/storage';
import { isTaskCompleted, getToday } from '../../utils/period';
import TaskCard from '../../components/TaskCard';
import './index.scss';

// 频率分组顺序（固定）
const FREQ_ORDER: Frequency[] = ['daily', 'every3days', 'weekly', 'yearly'];

// 频率对应的标题 emoji
const FREQ_ICONS: Record<Frequency, string> = {
  daily: '☀️',
  every3days: '🔄',
  weekly: '📅',
  yearly: '🎂',
};

// 使用函数组件 + hooks（Taro 推荐方式）
export default function IndexPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [today, setToday] = useState(getToday());
  // 折叠面板状态：记录哪些频率分组展开了
  const [expanded, setExpanded] = useState<Record<Frequency, boolean>>({
    daily: true,
    every3days: true,
    weekly: true,
    yearly: true,
  });

  // 每次页面显示时重新加载
  useDidShow(() => {
    refreshTasks();
  });

  const refreshTasks = () => {
    const t = getToday();
    setToday(t);
    setTasks(loadTasks());
  };

  const handleToggle = (id: string) => {
    const updated = toggleTask(id, today);
    setTasks(updated);

    // 轻触反馈
    Taro.vibrateShort({ type: 'light' }).catch(() => {});
  };

  const handleTapTask = (id: string) => {
    Taro.navigateTo({ url: `/pages/manage/index?id=${id}` });
  };

  const handleAdd = () => {
    Taro.navigateTo({ url: '/pages/manage/index' });
  };

  // 切换分组折叠
  const toggleExpand = (freq: Frequency) => {
    setExpanded((prev) => ({ ...prev, [freq]: !prev[freq] }));
  };

  // 按创建时间排序，未完成的排在前面
  const sortedTasks = [...tasks].sort((a, b) => {
    const aDone = isTaskCompleted(a, today);
    const bDone = isTaskCompleted(b, today);
    if (aDone !== bDone) return aDone ? 1 : -1;
    return a.createdAt.localeCompare(b.createdAt);
  });

  // 按频率分组
  const groupedTasks: Record<Frequency, Task[]> = {
    daily: [],
    every3days: [],
    weekly: [],
    yearly: [],
  };
  sortedTasks.forEach((task) => {
    groupedTasks[task.frequency]?.push(task);
  });

  // 每个分组的完成数
  const groupStats = (freq: Frequency) => {
    const list = groupedTasks[freq];
    const done = list.filter((t) => isTaskCompleted(t, today)).length;
    return { total: list.length, done };
  };

  const doneCount = tasks.filter((t) => isTaskCompleted(t, today)).length;
  const totalCount = tasks.length;

  return (
    <View className='page'>
      {/* 顶部 Header */}
      <View className='header'>
        <Text className='header__icon'>💕</Text>
        <Text className='header__title'>恋爱任务</Text>
        <Text className='header__subtitle'>
          {totalCount === 0
            ? '一起添加第一个任务吧～'
            : doneCount === totalCount
              ? '🎉 全部完成！太棒了！'
              : `已完成 ${doneCount}/${totalCount}`}
        </Text>
      </View>

      {/* 任务列表 */}
      <ScrollView
        className='task-list'
        scrollY
        refresherEnabled
        refresherTriggered={false}
        onRefresherRefresh={refreshTasks}
        refresherBackground='#fce4ec'
      >
        {sortedTasks.length === 0 ? (
          <View className='empty'>
            <Text className='empty__icon'>💌</Text>
            <Text className='empty__text'>还没有任务哦</Text>
            <Text className='empty__hint'>点击下方按钮，添加你们的第一个恋爱任务吧</Text>
          </View>
        ) : (
          FREQ_ORDER.map((freq) => {
            const list = groupedTasks[freq];
            if (list.length === 0) return null;
            const stats = groupStats(freq);
            const isExpanded = expanded[freq];

            return (
              <View key={freq} className='group'>
                {/* 分组标题栏 */}
                <View
                  className='group__header'
                  onClick={() => toggleExpand(freq)}
                >
                  <View className='group__header-left'>
                    <Text className='group__icon'>{FREQ_ICONS[freq]}</Text>
                    <Text className='group__label'>{FREQUENCY_LABELS[freq]}</Text>
                    <Text className='group__count'>
                      {stats.done === stats.total
                        ? ' ✓' + stats.total
                        : ` ${stats.done}/${stats.total}`}
                    </Text>
                  </View>
                  <Text className={`group__arrow ${isExpanded ? 'group__arrow--up' : ''}`}>
                    ›
                  </Text>
                </View>

                {/* 分组任务列表 */}
                {isExpanded && (
                  <View className='group__body'>
                    {list.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onToggle={handleToggle}
                        onTap={handleTapTask}
                      />
                    ))}
                  </View>
                )}
              </View>
            );
          })
        )}

        {/* 底部间距 */}
        <View style={{ height: '140rpx' }} />
      </ScrollView>

      {/* 底部添加按钮 */}
      <View className='footer'>
        <View className='add-btn' onClick={handleAdd}>
          <Text className='add-btn__icon'>+</Text>
          <Text className='add-btn__text'>添加新任务</Text>
        </View>
      </View>
    </View>
  );
}
