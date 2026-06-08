import { View, Text } from '@tarojs/components';
import { Task, FREQUENCY_LABELS } from '../../types/task';
import { isTaskCompleted, getRemainingDays, getToday } from '../../utils/period';
import FrequencyTag from '../FrequencyTag';
import './index.scss';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onTap: (id: string) => void;
}

export default function TaskCard({ task, onToggle, onTap }: TaskCardProps) {
  const today = getToday();
  const completed = isTaskCompleted(task, today);
  const remainingDays = getRemainingDays(task, today);

  return (
    <View
      className={`task-card ${completed ? 'task-card--done' : ''}`}
      onClick={() => onTap(task.id)}
    >
      {/* 勾选框 */}
      <View
        className={`task-card__check ${completed ? 'task-card__check--done' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggle(task.id);
        }}
      >
        {completed && <Text className='task-card__checkmark'>✓</Text>}
      </View>

      {/* 内容区 */}
      <View className='task-card__body'>
        <View className='task-card__header'>
          <Text className='task-card__emoji'>{task.emoji}</Text>
          <Text className='task-card__title'>{task.title}</Text>
        </View>
        <View className='task-card__meta'>
          <FrequencyTag frequency={task.frequency} remainingDays={remainingDays} />
          {completed ? (
            <Text className='task-card__status task-card__status--done'>✅ 已完成</Text>
          ) : (
            <Text className='task-card__status task-card__status--pending'>⏳ 待完成</Text>
          )}
        </View>
      </View>

      {/* 箭头 */}
      <Text className='task-card__arrow'>›</Text>
    </View>
  );
}
