import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Shield, Info, CheckCircle, BarChart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { questionsUnder30, questionsOver30, type Question } from "@/lib/questions";

const welcomeFormSchema = z.object({
  userName: z.string().min(1, "Nome é obrigatório"),
  userAge: z.number().min(13, "Idade mínima é 13 anos").max(100, "Idade máxima é 100 anos"),
});

type WelcomeFormData = z.infer<typeof welcomeFormSchema>;

interface User {
  name: string;
  age: number;
}

interface Analytics {
  under30: {
    totalSessions: number;
    averageScore: number;
    surveyResponses: string[];
  };
  over30: {
    totalSessions: number;
    averageScore: number;
    surveyResponses: string[];
  };
}

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<"welcome" | "quiz" | "results">("welcome");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [surveyResponse, setSurveyResponse] = useState<string>("");
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const { toast } = useToast();

  const welcomeForm = useForm<WelcomeFormData>({
    resolver: zodResolver(welcomeFormSchema),
    defaultValues: {
      userName: "",
      userAge: 0
    }
  });

  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics"],
    enabled: currentScreen === "results",
  });

  const saveResultsMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/quiz-sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({
        title: "Resultados salvos!",
        description: "Seus resultados foram salvos com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar os resultados.",
        variant: "destructive",
      });
    },
  });

  const handleWelcomeSubmit = (data: WelcomeFormData) => {
    const user = { name: data.userName, age: data.userAge };
    setCurrentUser(user);
    setCurrentQuestions(data.userAge < 30 ? questionsUnder30 : questionsOver30);
    setCurrentScreen("quiz");
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) {
      toast({
        title: "Selecione uma opção",
        description: "Por favor, selecione uma resposta antes de continuar.",
        variant: "destructive",
      });
      return;
    }

    const newAnswers = [...userAnswers, selectedAnswer];
    setUserAnswers(newAnswers);
    setSelectedAnswer(null);

    if (currentQuestionIndex + 1 < currentQuestions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setCurrentScreen("results");
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      const newAnswers = [...userAnswers];
      setSelectedAnswer(newAnswers[currentQuestionIndex - 1] || null);
      newAnswers.pop();
      setUserAnswers(newAnswers);
    }
  };

  const handleSaveResults = () => {
    if (!surveyResponse) {
      toast({
        title: "Responda à pesquisa",
        description: "Por favor, responda à pesquisa antes de salvar.",
        variant: "destructive",
      });
      return;
    }

    if (!currentUser) return;

    const score = userAnswers.filter((answer, index) => 
      answer === currentQuestions[index].answer
    ).length;

    const sessionData = {
      userId: `user-${Date.now()}`,
      userName: currentUser.name,
      userAge: currentUser.age,
      score,
      totalQuestions: currentQuestions.length,
      answers: JSON.stringify(userAnswers),
      surveyResponse,
      ageGroup: currentUser.age < 30 ? "under30" : "over30",
    };

    saveResultsMutation.mutate(sessionData);
  };

  const handleRestart = () => {
    setCurrentScreen("welcome");
    setCurrentUser(null);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedAnswer(null);
    setSurveyResponse("");
    setCurrentQuestions([]);
    welcomeForm.reset();
  };

  const calculateScore = () => {
    return userAnswers.filter((answer, index) => 
      answer === currentQuestions[index].answer
    ).length;
  };

  const getPersonalizedFeedback = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) {
      return "Excelente! Você demonstra boa capacidade de identificar fake news. Continue verificando fontes antes de compartilhar informações.";
    } else if (percentage >= 60) {
      return "Bom trabalho! Você tem conhecimento básico sobre fake news, mas pode melhorar. Continue estudando sobre verificação de fontes.";
    } else {
      return "É importante aprender mais sobre identificação de fake news. Sempre verifique as fontes e procure informações em sites confiáveis.";
    }
  };

  const progress = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
  const score = calculateScore();
  const percentage = currentQuestions.length > 0 ? (score / currentQuestions.length) * 100 : 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-surface shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Quiz Inteligência Digital</h1>
                <p className="text-sm text-gray-600 hidden sm:block">Combate às Fake News</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-6 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Welcome Screen */}
          {currentScreen === "welcome" && (
            <div className="max-w-2xl mx-auto">
              <Card className="shadow-lg border border-gray-100">
                <CardContent className="p-6 sm:p-8">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-r from-primary to-primary-dark rounded-full flex items-center justify-center mx-auto mb-4">
                      <Info className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Bem-vindo ao Quiz!</h2>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                      Teste seus conhecimentos sobre fake news e desinformação. 
                      Vamos personalizar as perguntas de acordo com seu perfil.
                    </p>
                  </div>

                  <Form {...welcomeForm}>
                    <form onSubmit={welcomeForm.handleSubmit(handleWelcomeSubmit)} className="space-y-6">
                      <FormField
                        control={welcomeForm.control}
                        name="userName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-700">Seu nome</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Digite seu nome"
                                {...field}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={welcomeForm.control}
                        name="userAge"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-700">Sua idade</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="Digite sua idade"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                                min="13"
                                max="100"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                          <div className="text-sm text-blue-800">
                            <p className="font-medium">Por que coletamos sua idade?</p>
                            <p className="mt-1">Pessoas de diferentes idades consomem informações de formas distintas. Vamos personalizar as perguntas para seu contexto digital!</p>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-3 px-6 rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                      >
                        Começar Quiz
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Quiz Screen */}
          {currentScreen === "quiz" && currentUser && (
            <div className="max-w-3xl mx-auto">
              <div className="mb-6">
                {/* Progress Bar */}
                <Card className="shadow-sm border border-gray-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Progresso</span>
                      <span className="text-sm font-medium text-primary">
                        {currentQuestionIndex + 1}/{currentQuestions.length}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* User greeting */}
                <div className="mt-4 text-center">
                  <p className="text-gray-600">
                    <span className="font-medium">{currentUser.name}</span>, 
                    estas perguntas foram selecionadas para seu perfil etário
                  </p>
                </div>
              </div>

              {/* Question Card */}
              <Card className="shadow-lg border border-gray-100">
                <CardContent className="p-6 sm:p-8">
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">
                      {currentQuestions[currentQuestionIndex]?.question}
                    </h3>

                    <div className="space-y-3">
                      {currentQuestions[currentQuestionIndex]?.options.map((option, index) => (
                        <label 
                          key={index}
                          className={`flex items-start space-x-3 p-4 border border-gray-200 rounded-lg cursor-pointer transition-colors ${
                            selectedAnswer === index 
                              ? 'border-primary bg-blue-50' 
                              : 'hover:border-primary hover:bg-blue-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="question"
                            value={index}
                            checked={selectedAnswer === index}
                            onChange={() => setSelectedAnswer(index)}
                            className="mt-1 text-primary focus:ring-primary"
                          />
                          <span className="text-gray-800 font-medium">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-8">
                    <Button
                      variant="ghost"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIndex === 0}
                      className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ← Anterior
                    </Button>
                    <Button
                      onClick={handleNextQuestion}
                      className="bg-primary hover:bg-primary-dark text-white font-medium py-2 px-6 rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                    >
                      {currentQuestionIndex + 1 < currentQuestions.length ? "Próxima →" : "Finalizar →"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Results Screen */}
          {currentScreen === "results" && currentUser && (
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Personal Results Card */}
                <Card className="shadow-lg border border-gray-100">
                  <CardContent className="p-6">
                    <div className="text-center mb-6">
                      <div className="w-20 h-20 bg-gradient-to-r from-secondary to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-10 h-10 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Parabéns, {currentUser.name}!
                      </h2>
                      <p className="text-gray-600">Você completou o quiz com sucesso</p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                        <span className="font-medium text-green-800">Sua Pontuação</span>
                        <span className="text-2xl font-bold text-green-600">{score}/{currentQuestions.length}</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <span className="font-medium text-blue-800">Percentual</span>
                        <span className="text-xl font-bold text-blue-600">{percentage.toFixed(0)}%</span>
                      </div>
                    </div>

                    {/* Personalized feedback */}
                    <div className="mt-6 p-4 bg-accent/10 rounded-lg border border-accent/20">
                      <p className="text-sm text-gray-700 font-medium mb-2">Feedback personalizado:</p>
                      <p className="text-sm text-gray-600">
                        {getPersonalizedFeedback(score, currentQuestions.length)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Age Group Analytics Card */}
                <Card className="shadow-lg border border-gray-100">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                      <BarChart className="w-5 h-5 mr-2 text-primary" />
                      Comparação por Idade
                    </h3>

                    <div className="space-y-4">
                      {analytics && (
                        <>
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                Sua Faixa Etária ({currentUser.age < 30 ? "-30" : "30+"})
                              </span>
                              <span className="text-sm font-bold text-primary">
                                {currentUser.age < 30 
                                  ? `${analytics.under30?.averageScore.toFixed(1)}/${currentQuestions.length}`
                                  : `${analytics.over30?.averageScore.toFixed(1)}/${currentQuestions.length}`
                                }
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ 
                                  width: `${currentUser.age < 30 
                                    ? (analytics.under30?.averageScore / currentQuestions.length) * 100
                                    : (analytics.over30?.averageScore / currentQuestions.length) * 100
                                  }%` 
                                }}
                              />
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              Baseado em {currentUser.age < 30 
                                ? analytics.under30?.totalSessions 
                                : analytics.over30?.totalSessions
                              } participantes
                            </p>
                          </div>

                          <div className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                Faixa Etária ({currentUser.age < 30 ? "30+" : "-30"})
                              </span>
                              <span className="text-sm font-bold text-gray-500">
                                {currentUser.age < 30 
                                  ? `${analytics.over30?.averageScore.toFixed(1)}/${currentQuestions.length}`
                                  : `${analytics.under30?.averageScore.toFixed(1)}/${currentQuestions.length}`
                                }
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-gray-400 h-2 rounded-full" 
                                style={{ 
                                  width: `${currentUser.age < 30 
                                    ? (analytics.over30?.averageScore / currentQuestions.length) * 100
                                    : (analytics.under30?.averageScore / currentQuestions.length) * 100
                                  }%` 
                                }}
                              />
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              Baseado em {currentUser.age < 30 
                                ? analytics.over30?.totalSessions 
                                : analytics.under30?.totalSessions
                              } participantes
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Survey question */}
                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="font-medium text-yellow-800 mb-3">Pesquisa Rápida:</h4>
                      <label className="block text-sm font-medium text-yellow-700 mb-2">
                        Você já caiu em fake news?
                      </label>
                      <Select value={surveyResponse} onValueChange={setSurveyResponse}>
                        <SelectTrigger className="w-full p-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent">
                          <SelectValue placeholder="Selecione uma opção" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Sim">Sim, já caí</SelectItem>
                          <SelectItem value="Não">Não, nunca caí</SelectItem>
                          <SelectItem value="Talvez">Talvez, não tenho certeza</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Action buttons */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={handleSaveResults}
                  disabled={saveResultsMutation.isPending}
                  className="bg-secondary hover:bg-green-600 text-white font-medium py-3 px-6 rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-secondary"
                >
                  {saveResultsMutation.isPending ? "Salvando..." : "Salvar Resultados"}
                </Button>
                <Button
                  onClick={handleRestart}
                  variant="secondary"
                  className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-6 rounded-lg transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-gray-600"
                >
                  Fazer Novamente
                </Button>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-gray-200 mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>Quiz Inteligência Digital © 2024 - Educação contra a desinformação</p>
            <p className="mt-1">Dados armazenados localmente para fins educacionais</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
