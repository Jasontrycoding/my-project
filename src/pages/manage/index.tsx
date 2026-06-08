import { useState, useEffect, useCallback } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Frequency, Task, FREQUENCY_LABELS } from '../../types/task';
import { loadTasks, addTask, updateTask, deleteTask, generateId } from '../../utils/storage';
import { getToday } from '../../utils/period';
import './index.scss';

const FREQ_OPTIONS: Frequency[] = ['daily', 'every3days', 'weekly', 'yearly'];

// 常用的 emoji 列表
const EMOJI_OPTIONS = [
  '💋', '💕', '💝', '💌', '💗', '💖', '💘', '💓', '💞', '💟',
  '🌹', '🌸', '💐', '🌺', '🌻', '🌷', '🥀', '🌼',
  '🎁', '🎀', '🎂', '🍰', '🍫', '🍿', '🎬', '🎵',
  '🤗', '🥰', '😘', '😍', '🥺',
  '✈️', '🏖️', '🌅', '🌌', '🏠',
  '💪', '🔥', '✨', '⭐', '💎',
];

export default function ManagePage() {
  const [id, setId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('💕');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isEdit = id !== null;

  useEffect(() => {
    // 获取 URL 参数
    const instance = Taro.getCurrentInstance();
    const params = instance.router?.params;
    if (params?.id) {
      const taskId = params.id;
      setId(taskId);
      const tasks = loadTasks();
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        setTitle(task.title);
        setEmoji(task.emoji);
        setFrequency(task.frequency);
      }
    }
  }, []);

  const handleSave = useCallback(() => {
    if (!title.trim()) {
      Taro.showToast({ title: '请输入任务名称', icon: 'none' });
      return;
    }

    if (isEdit) {
      updateTask(id!, { title: title.trim(), emoji, frequency });
      Taro.showToast({ title: '已更新', icon: 'success' });
      Taro.navigateBack();
    } else {
      const newTask: Task = {
        id: generateId(),
        title: title.trim(),
        emoji,
        frequency,
        completedAt: null,
        createdAt: getToday(),
      };
      addTask(newTask);
      Taro.showToast({ title: '已添加 💕', icon: 'success' });
      Taro.navigateBack();
    }
  }, [title, emoji, frequency, isEdit, id]);

  const handleDelete = useCallback(() => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除「${title}」吗？`,
      confirmText: '删除',
      confirmColor: '#e05555',
      success: (res) => {
        if (res.confirm) {
          deleteTask(id!);
          Taro.showToast({ title: '已删除', icon: 'success' });
          Taro.navigateBack();
        }
      },
    });
  }, [id, title]);

  return (
    <View className='manage-page'>
      {/* 表单 */}
      <View className='form'>
        {/* Emoji 选择 */}
        <View className='form__section'>
          <Text className='form__label'>图标</Text>
          <View className='emoji-selector'>
            <View className='emoji-selector__current' onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
              <Text className='emoji-selector__emoji'>{emoji}</Text>
              <Text className='emoji-selector__arrow'>{showEmojiPicker ? '▲' : '▼'}</Text>
            </View>
            {showEmojiPicker && (
              <View className='emoji-selector__grid'>
                {EMOJI_OPTIONS.map((e) => (
                  <View
                    key={e}
                    className={`emoji-selector__item ${emoji === e ? 'emoji-selector__item--active' : ''}`}
                    onClick={() => {
                      setEmoji(e);
                      setShowEmojiPicker(false);
                    }}
                  >
                    <Text>{e}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* 任务名称 */}
        <View className='form__section'>
          <Text className='form__label'>任务名称</Text>
          <Input
            className='form__input'
            placeholder='例如：早安吻、送花、约会...'
            value={title}
            onInput={(e) => setTitle(e.detail.value)}
            maxlength={20}
            focus={!isEdit}
          />
        </View>

        {/* 频率选择 */}
        <View className='form__section'>
          <Text className='form__label'>重复频率</Text>
          <View className='freq-options'>
            {FREQ_OPTIONS.map((f) => (
              <View
                key={f}
                className={`freq-option ${frequency === f ? 'freq-option--active' : ''}`}
                onClick={() => setFrequency(f)}
              >
                <Text>{FREQUENCY_LABELS[f]}</Text>
              </View>
            ))}
          </View>
          <Text className='form__hint'>
            {frequency === 'daily' && '任务每天重置，需要每天完成'}
            {frequency === 'every3days' && '任务每 3 天重置一次'}
            {frequency === 'weekly' && '任务每周重置一次'}
            {frequency === 'yearly' && '任务每年重置一次'}
          </Text>
        </View>
      </View>

      {/* 操作按钮 */}
      <View className='actions'>
        <Button className='btn-save' onClick={handleSave}>
          {isEdit ? '保存修改' : '✨ 添加任务'}
        </Button>

        {isEdit && (
          <Button className='btn-delete' onClick={handleDelete}>
            删除任务
          </Button>
        )}
      </View>
    </View>
  );
}
