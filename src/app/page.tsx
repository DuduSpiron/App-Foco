'use client'

import { useState, useEffect } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { format, addDays, subDays, isToday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Menu, CheckCircle, Target, Settings, Calendar as CalendarIcon, Award, ChevronDown, ChevronUp } from 'lucide-react'

interface DailyGoal {
  id: string
  name: string
  progress: number
  completed: boolean
  date: string
}

interface Task {
  id: string
  name: string
  completed: boolean
  progress: number
  reward: string
  period: 'manha' | 'trabalho' | 'tarde' | 'noite'
  date: string
}

interface CompletedGoal {
  id: string
  name: string
  completionDate: string
  finalProgress: number
}

export default function ProductivityApp() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [completedGoals, setCompletedGoals] = useState<CompletedGoal[]>([])
  const [activeView, setActiveView] = useState<'today' | 'completed' | 'settings'>('today')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCalendarExpanded, setIsCalendarExpanded] = useState(false)

  // Carregar dados do localStorage
  useEffect(() => {
    const savedGoals = localStorage.getItem('dailyGoals')
    const savedTasks = localStorage.getItem('tasks')
    const savedCompletedGoals = localStorage.getItem('completedGoals')
    const hasInitialized = localStorage.getItem('hasInitialized')

    if (savedGoals) setDailyGoals(JSON.parse(savedGoals))
    if (savedTasks) setTasks(JSON.parse(savedTasks))
    if (savedCompletedGoals) setCompletedGoals(JSON.parse(savedCompletedGoals))

    // Initialize with sample data if first time
    if (!hasInitialized) {
      const today = format(new Date(), 'yyyy-MM-dd')
      
      // Sample goals
      const sampleGoals: DailyGoal[] = [
        {
          id: '1',
          name: 'Estudar 2 horas',
          progress: 25,
          completed: false,
          date: today
        },
        {
          id: '2',
          name: 'Fazer exercícios físicos',
          progress: 60,
          completed: false,
          date: today
        },
        {
          id: '3',
          name: 'Ler 30 minutos',
          progress: 80,
          completed: false,
          date: today
        }
      ]

      // Sample tasks
      const sampleTasks: Task[] = [
        {
          id: '1',
          name: 'Meditação matinal',
          completed: true,
          progress: 100,
          reward: 'Café especial',
          period: 'manha',
          date: today
        },
        {
          id: '2',
          name: 'Revisar emails',
          completed: false,
          progress: 0,
          reward: '15 minutos de redes sociais',
          period: 'manha',
          date: today
        },
        {
          id: '3',
          name: 'Projeto importante',
          completed: false,
          progress: 30,
          reward: 'Almoço favorito',
          period: 'trabalho',
          date: today
        },
        {
          id: '4',
          name: 'Reunião com equipe',
          completed: false,
          progress: 0,
          reward: 'Pausa para café',
          period: 'trabalho',
          date: today
        },
        {
          id: '5',
          name: 'Caminhada',
          completed: false,
          progress: 0,
          reward: 'Sorvete',
          period: 'tarde',
          date: today
        },
        {
          id: '6',
          name: 'Estudar novo idioma',
          completed: false,
          progress: 0,
          reward: 'Assistir série',
          period: 'tarde',
          date: today
        },
        {
          id: '7',
          name: 'Planejar próximo dia',
          completed: false,
          progress: 0,
          reward: 'Chá relaxante',
          period: 'noite',
          date: today
        },
        {
          id: '8',
          name: 'Diário/gratidão',
          completed: false,
          progress: 0,
          reward: 'Música relaxante',
          period: 'noite',
          date: today
        }
      ]

      setDailyGoals(sampleGoals)
      setTasks(sampleTasks)
      
      localStorage.setItem('dailyGoals', JSON.stringify(sampleGoals))
      localStorage.setItem('tasks', JSON.stringify(sampleTasks))
      localStorage.setItem('hasInitialized', 'true')
    }
  }, [])

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem('dailyGoals', JSON.stringify(dailyGoals))
  }, [dailyGoals])

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('completedGoals', JSON.stringify(completedGoals))
  }, [completedGoals])

  // Reagendar tarefas não concluídas para o próximo dia
  const rescheduleIncompleteTasks = () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd')
    
    const incompleteTasks = tasks.filter(task => 
      task.date === today && !task.completed
    )
    
    if (incompleteTasks.length > 0) {
      const rescheduledTasks = incompleteTasks.map(task => ({
        ...task,
        date: tomorrow,
        progress: 0,
        completed: false
      }))
      
      setTasks(prev => [...prev, ...rescheduledTasks])
    }
  }

  // Verificar e reagendar tarefas ao mudar de dia
  useEffect(() => {
    const lastCheck = localStorage.getItem('lastTaskCheck')
    const today = format(new Date(), 'yyyy-MM-dd')
    
    if (lastCheck !== today) {
      rescheduleIncompleteTasks()
      localStorage.setItem('lastTaskCheck', today)
    }
  }, [])

  const updateGoalProgress = (goalId: string, progress: number) => {
    setDailyGoals(prev => 
      prev.map(goal => 
        goal.id === goalId 
          ? { 
              ...goal, 
              progress, 
              completed: progress === 100 
            } 
          : goal
      )
    )

    // Se completou 100%, adicionar aos objetivos concluídos
    if (progress === 100) {
      const goal = dailyGoals.find(g => g.id === goalId)
      if (goal) {
        setCompletedGoals(prev => [
          ...prev,
          {
            id: `${goal.id}-${Date.now()}`,
            name: goal.name,
            completionDate: format(new Date(), 'yyyy-MM-dd'),
            finalProgress: 100
          }
        ])
      }
    }
  }

  const updateTaskProgress = (taskId: string, completed: boolean) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              completed,
              progress: completed ? 100 : 0
            } 
          : task
      )
    )
  }

  const getTasksForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return tasks.filter(task => task.date === dateStr)
  }

  const getGoalsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return dailyGoals.filter(goal => goal.date === dateStr)
  }

  const getPeriodLabel = (period: string) => {
    const labels = {
      manha: 'Manhã',
      trabalho: 'Trabalho',
      tarde: 'Tarde',
      noite: 'Noite'
    }
    return labels[period as keyof typeof labels] || period
  }

  const getPeriodColor = (period: string) => {
    const colors = {
      manha: 'bg-yellow-100 border-yellow-300',
      trabalho: 'bg-blue-100 border-blue-300',
      tarde: 'bg-orange-100 border-orange-300',
      noite: 'bg-purple-100 border-purple-300'
    }
    return colors[period as keyof typeof colors] || 'bg-gray-100 border-gray-300'
  }

  // Settings form states
  const [newGoal, setNewGoal] = useState({ name: '', progress: 0 })
  const [newTask, setNewTask] = useState({ 
    name: '', 
    reward: '', 
    period: 'manha' as 'manha' | 'trabalho' | 'tarde' | 'noite' 
  })
  const [editingGoal, setEditingGoal] = useState<string | null>(null)
  const [editingTask, setEditingTask] = useState<string | null>(null)
  const [editGoalData, setEditGoalData] = useState({ name: '', progress: 0 })
  const [editTaskData, setEditTaskData] = useState({ 
    name: '', 
    reward: '', 
    period: 'manha' as 'manha' | 'trabalho' | 'tarde' | 'noite' 
  })
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)

  const addGoal = () => {
    if (newGoal.name.trim()) {
      const selectedDateStr = format(selectedDate, 'yyyy-MM-dd')
      const goal: DailyGoal = {
        id: Date.now().toString(),
        name: newGoal.name,
        progress: newGoal.progress,
        completed: newGoal.progress === 100,
        date: selectedDateStr
      }
      setDailyGoals(prev => [...prev, goal])
      setNewGoal({ name: '', progress: 0 })
      setShowAddGoal(false)
    }
  }

  const addTask = () => {
    if (newTask.name.trim() && newTask.reward.trim()) {
      const selectedDateStr = format(selectedDate, 'yyyy-MM-dd')
      const task: Task = {
        id: Date.now().toString(),
        name: newTask.name,
        completed: false,
        progress: 0,
        reward: newTask.reward,
        period: newTask.period,
        date: selectedDateStr
      }
      setTasks(prev => [...prev, task])
      setNewTask({ name: '', reward: '', period: 'manha' })
      setShowAddTask(false)
    }
  }

  const deleteGoal = (goalId: string) => {
    setDailyGoals(prev => prev.filter(goal => goal.id !== goalId))
  }

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId))
  }

  const startEditGoal = (goal: DailyGoal) => {
    setEditingGoal(goal.id)
    setEditGoalData({ name: goal.name, progress: goal.progress })
    setShowAddGoal(false)
  }

  const startEditTask = (task: Task) => {
    setEditingTask(task.id)
    setEditTaskData({ name: task.name, reward: task.reward, period: task.period })
    setShowAddTask(false)
  }

  const saveEditGoal = () => {
    if (editingGoal && editGoalData.name.trim()) {
      setDailyGoals(prev => 
        prev.map(goal => 
          goal.id === editingGoal 
            ? { 
                ...goal, 
                name: editGoalData.name,
                progress: editGoalData.progress,
                completed: editGoalData.progress === 100
              } 
            : goal
        )
      )
      cancelEditGoal()
    }
  }

  const saveEditTask = () => {
    if (editingTask && editTaskData.name.trim() && editTaskData.reward.trim()) {
      setTasks(prev => 
        prev.map(task => 
          task.id === editingTask 
            ? { 
                ...task, 
                name: editTaskData.name,
                reward: editTaskData.reward,
                period: editTaskData.period
              } 
            : task
        )
      )
      cancelEditTask()
    }
  }

  const cancelEditGoal = () => {
    setEditingGoal(null)
    setEditGoalData({ name: '', progress: 0 })
  }

  const cancelEditTask = () => {
    setEditingTask(null)
    setEditTaskData({ name: '', reward: '', period: 'manha' })
  }

  const todayTasks = getTasksForDate(selectedDate)
  const todayGoals = getGoalsForDate(selectedDate)

  const SidebarContent = () => (
    <div className="flex flex-col h-full p-4">
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">Menu</h2>
        <div className="space-y-2">
          <Button
            variant={activeView === 'today' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => {
              setActiveView('today')
              setIsSidebarOpen(false)
            }}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Tarefas de Hoje
          </Button>
          <Button
            variant={activeView === 'completed' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => {
              setActiveView('completed')
              setIsSidebarOpen(false)
            }}
          >
            <Target className="mr-2 h-4 w-4" />
            Objetivos Concluídos
          </Button>
          <Button
            variant={activeView === 'settings' ? 'default' : 'ghost'}
            className="w-full justify-start"
            onClick={() => {
              setActiveView('settings')
              setIsSidebarOpen(false)
            }}
          >
            <Settings className="mr-2 h-4 w-4" />
            Configurações
          </Button>
        </div>
      </div>

      {activeView === 'completed' && (
        <div className="flex-1">
          <h3 className="text-md font-semibold mb-3">Objetivos Concluídos</h3>
          <ScrollArea className="h-96">
            <div className="space-y-3">
              {completedGoals.map((goal) => (
                <Card key={goal.id} className="p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-sm">{goal.name}</h4>
                    <Badge variant="secondary" className="text-xs">
                      {goal.finalProgress}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Concluído em: {format(parseISO(goal.completionDate), 'dd/MM/yyyy')}
                  </p>
                </Card>
              ))}
              {completedGoals.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum objetivo concluído ainda
                </p>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Header Mobile */}
      <div className="lg:hidden sticky top-0 z-50 bg-background border-b">
        <div className="flex items-center justify-between p-4">
          <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <h1 className="text-xl font-bold">Produtividade Diária</h1>
          <div className="w-9" />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar Desktop */}
        <div className="hidden lg:block w-80 border-r bg-muted/10">
          <SidebarContent />
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-6">
          {activeView === 'today' && (
            <div className="space-y-6">
              {/* Calendar */}
              <div className="flex justify-center mb-4">
                <Button
                  variant="outline"
                  onClick={() => setIsCalendarExpanded(!isCalendarExpanded)}
                  className="flex items-center gap-2 px-3 py-2 h-auto"
                >
                  <CalendarIcon className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {format(selectedDate, 'dd', { locale: ptBR })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(selectedDate, 'MMMM', { locale: ptBR })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(selectedDate, 'yyyy', { locale: ptBR })}
                  </span>
                  {isCalendarExpanded ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </Button>
              </div>

              {/* Expanded Calendar View */}
              {isCalendarExpanded && (
                <Card className="mb-4">
                  <CardContent className="p-4">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) {
                          setSelectedDate(date)
                          setIsCalendarExpanded(false)
                        }
                      }}
                      locale={ptBR}
                      className="rounded-md border mx-auto"
                    />
                    <div className="flex justify-center gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDate(subDays(selectedDate, 1))}
                      >
                        Anterior
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDate(new Date())}
                        disabled={isToday(selectedDate)}
                      >
                        Hoje
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDate(addDays(selectedDate, 1))}
                      >
                        Próximo
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Daily Goals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Metas do Dia - {format(selectedDate, 'dd/MM/yyyy')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {todayGoals.map((goal) => (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{goal.name}</span>
                        <Badge variant={goal.completed ? 'default' : 'secondary'}>
                          {goal.progress}%
                        </Badge>
                      </div>
                      <Progress value={goal.progress} className="h-2" />
                      <Slider
                        value={[goal.progress]}
                        onValueChange={(value) => updateGoalProgress(goal.id, value[0])}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  ))}
                  {todayGoals.length === 0 && (
                    <p className="text-muted-foreground text-center py-4">
                      Nenhuma meta para este dia
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Daily Tasks */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Tarefas do Dia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['manha', 'trabalho', 'tarde', 'noite'].map((period) => {
                      const periodTasks = todayTasks.filter(task => task.period === period)
                      if (periodTasks.length === 0) return null

                      return (
                        <div key={period} className="space-y-3">
                          <h3 className="font-semibold text-lg border-b pb-2">
                            {getPeriodLabel(period)}
                          </h3>
                          <div className="space-y-3">
                            {periodTasks.map((task) => (
                              <Card 
                                key={task.id} 
                                className={`p-4 ${getPeriodColor(period)} border`}
                              >
                                <div className="space-y-3">
                                  <div className="flex items-start gap-3">
                                    <Checkbox
                                      checked={task.completed}
                                      onCheckedChange={(checked) => 
                                        updateTaskProgress(task.id, checked as boolean)
                                      }
                                      className="mt-1"
                                    />
                                    <div className="flex-1 space-y-2">
                                      <div className="flex justify-between items-start">
                                        <span className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                                          {task.name}
                                        </span>
                                        <Badge variant="outline" className="text-xs">
                                          {task.progress}%
                                        </Badge>
                                      </div>
                                      <Progress value={task.progress} className="h-2" />
                                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Award className="h-4 w-4" />
                                        <span>{task.reward}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                    {todayTasks.length === 0 && (
                      <p className="text-muted-foreground text-center py-4">
                        Nenhuma tarefa para este dia
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeView === 'settings' && (
            <div className="space-y-6">
              {/* Goals Management */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Gerenciar Metas
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddGoal(!showAddGoal)}
                      className="text-xs"
                    >
                      {showAddGoal ? 'Cancelar' : 'Adicionar Meta'}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Goal Form - Compact */}
                  {showAddGoal && (
                    <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                      <div>
                        <label className="text-sm font-medium">Nome da Meta</label>
                        <input
                          type="text"
                          value={newGoal.name}
                          onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: Estudar 2 horas"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Progresso Inicial (%)</label>
                        <Slider
                          value={[newGoal.progress]}
                          onValueChange={(value) => setNewGoal(prev => ({ ...prev, progress: value[0] }))}
                          max={100}
                          step={1}
                          className="w-full"
                        />
                        <div className="text-center text-sm text-muted-foreground mt-1">
                          {newGoal.progress}%
                        </div>
                      </div>
                      <Button onClick={addGoal} className="w-full" size="sm">
                        Salvar Meta
                      </Button>
                    </div>
                  )}

                  {/* Edit Goal Form - Compact */}
                  {editingGoal && (
                    <div className="space-y-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div>
                        <label className="text-sm font-medium">Nome da Meta</label>
                        <input
                          type="text"
                          value={editGoalData.name}
                          onChange={(e) => setEditGoalData(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: Estudar 2 horas"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Progresso (%)</label>
                        <Slider
                          value={[editGoalData.progress]}
                          onValueChange={(value) => setEditGoalData(prev => ({ ...prev, progress: value[0] }))}
                          max={100}
                          step={1}
                          className="w-full"
                        />
                        <div className="text-center text-sm text-muted-foreground mt-1">
                          {editGoalData.progress}%
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={saveEditGoal} className="flex-1" size="sm">
                          Salvar
                        </Button>
                        <Button onClick={cancelEditGoal} variant="outline" className="flex-1" size="sm">
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">Metas para {format(selectedDate, 'dd/MM/yyyy')}</h3>
                    <ScrollArea className="h-48">
                      <div className="space-y-2">
                        {dailyGoals.filter(goal => goal.date === format(selectedDate, 'yyyy-MM-dd')).map((goal) => (
                          <Card key={goal.id} className="p-3">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium text-sm">{goal.name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Progress value={goal.progress} className="h-2 flex-1" />
                                  <span className="text-xs text-muted-foreground">{goal.progress}%</span>
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => startEditGoal(goal)}
                                  className="text-blue-500 hover:text-blue-700 h-6 w-6 p-0"
                                >
                                  ✏️
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteGoal(goal.id)}
                                  className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                                >
                                  ×
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                        {dailyGoals.filter(goal => goal.date === format(selectedDate, 'yyyy-MM-dd')).length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhuma meta para esta data
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>

              {/* Tasks Management */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Gerenciar Tarefas
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddTask(!showAddTask)}
                      className="text-xs"
                    >
                      {showAddTask ? 'Cancelar' : 'Adicionar Tarefa'}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Task Form - Compact */}
                  {showAddTask && (
                    <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                      <div>
                        <label className="text-sm font-medium">Nome da Tarefa</label>
                        <input
                          type="text"
                          value={newTask.name}
                          onChange={(e) => setNewTask(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: Fazer exercícios"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Recompensa</label>
                        <input
                          type="text"
                          value={newTask.reward}
                          onChange={(e) => setNewTask(prev => ({ ...prev, reward: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: 30 minutos de lazer"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Período</label>
                        <select
                          value={newTask.period}
                          onChange={(e) => setNewTask(prev => ({ ...prev, period: e.target.value as any }))}
                          className="w-full p-2 border rounded-md text-sm"
                        >
                          <option value="manha">Manhã</option>
                          <option value="trabalho">Trabalho</option>
                          <option value="tarde">Tarde</option>
                          <option value="noite">Noite</option>
                        </select>
                      </div>
                      <Button onClick={addTask} className="w-full" size="sm">
                        Salvar Tarefa
                      </Button>
                    </div>
                  )}

                  {/* Edit Task Form - Compact */}
                  {editingTask && (
                    <div className="space-y-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div>
                        <label className="text-sm font-medium">Nome da Tarefa</label>
                        <input
                          type="text"
                          value={editTaskData.name}
                          onChange={(e) => setEditTaskData(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: Fazer exercícios"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Recompensa</label>
                        <input
                          type="text"
                          value={editTaskData.reward}
                          onChange={(e) => setEditTaskData(prev => ({ ...prev, reward: e.target.value }))}
                          className="w-full p-2 border rounded-md text-sm"
                          placeholder="Ex: 30 minutos de lazer"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Período</label>
                        <select
                          value={editTaskData.period}
                          onChange={(e) => setEditTaskData(prev => ({ ...prev, period: e.target.value as any }))}
                          className="w-full p-2 border rounded-md text-sm"
                        >
                          <option value="manha">Manhã</option>
                          <option value="trabalho">Trabalho</option>
                          <option value="tarde">Tarde</option>
                          <option value="noite">Noite</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={saveEditTask} className="flex-1" size="sm">
                          Salvar
                        </Button>
                        <Button onClick={cancelEditTask} variant="outline" className="flex-1" size="sm">
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">Tarefas para {format(selectedDate, 'dd/MM/yyyy')}</h3>
                    <ScrollArea className="h-48">
                      <div className="space-y-2">
                        {tasks.filter(task => task.date === format(selectedDate, 'yyyy-MM-dd')).map((task) => (
                          <Card key={task.id} className="p-3">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium text-sm">{task.name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {getPeriodLabel(task.period)}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    🎁 {task.reward}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => startEditTask(task)}
                                  className="text-green-600 hover:text-green-800 h-6 w-6 p-0"
                                >
                                  ✏️
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteTask(task.id)}
                                  className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                                >
                                  ×
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                        {tasks.filter(task => task.date === format(selectedDate, 'yyyy-MM-dd')).length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            Nenhuma tarefa para esta data
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>

              {/* Data Management */}
              <Card>
                <CardHeader>
                  <CardTitle>Gerenciamento de Dados</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        if (confirm('Tem certeza que deseja limpar todos os dados?')) {
                          localStorage.clear()
                          setDailyGoals([])
                          setTasks([])
                          setCompletedGoals([])
                        }
                      }}
                    >
                      Limpar Todos os Dados
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      Esta ação não pode ser desfeita
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}