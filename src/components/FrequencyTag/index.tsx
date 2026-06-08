import { View, Text } from '@tarojs/components';
import { Frequency, FREQUENCY_LABELS } from '../../types/task';
import './index.scss';

interface FrequencyTagProps {
  frequency: Frequency;
  remainingDays: number;
}

export default function FrequencyTag({ frequency, remainingDays }: FrequencyTagProps) {
  const isUrgent = remainingDays <= 1 && frequency !== 'yearly';
  const isYearlyUrgent = frequency === 'yearly' && remainingDays <= 30;

  return (
    <View className={`freq-tag ${isUrgent || isYearlyUrgent ? 'freq-tag--urgent' : ''}`}>
      <Text className='freq-tag__label'>{FREQUENCY_LABELS[frequency]}</Text>
      {frequency !== 'daily' && (
        <Text className='freq-tag__countdown'> · 剩{remainingDays}天</Text>
      )}
    </View>
  );
}
