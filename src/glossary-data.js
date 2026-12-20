// Редактируемый каталог Сноскина. Примеры не являются решениями заданий.
export const glossaryCategories = [
  {
    "id": "syntax",
    "title": "Синтаксис и ключевые слова"
  },
  {
    "id": "operators",
    "title": "Операторы"
  },
  {
    "id": "types",
    "title": "Типы данных и значения"
  },
  {
    "id": "builtins",
    "title": "Встроенные функции"
  },
  {
    "id": "methods",
    "title": "Методы объектов"
  },
  {
    "id": "libraries",
    "title": "Модули и функции библиотек"
  },
  {
    "id": "errors",
    "title": "Ошибки и исключения"
  },
  {
    "id": "concepts",
    "title": "Понятия программирования"
  }
];

export const glossaryEntries = [
  {
    "id": "if",
    "title": "if",
    "category": "syntax",
    "summary": "Ключевое слово, начинающее условную конструкцию. Вложенный блок выполняется, если условие истинно.",
    "example": "rain = True\nif rain:\n    print(\"Зонт\")",
    "expectedOutput": "Зонт",
    "details": [
      "После условия ставят двоеточие. Отступ обозначает блок, относящийся к if.",
      "Условие проверяет истинность объекта: оно не обязано быть самим значением True."
    ],
    "aliases": [
      "если",
      "условие",
      "ветвление"
    ],
    "relatedIds": [
      "elif",
      "else",
      "bool",
      "indentation"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "if"
      }
    ],
    "moduleIds": [
      3
    ],
    "sourceKey": "control"
  },
  {
    "id": "elif",
    "title": "elif",
    "category": "syntax",
    "summary": "Ключевое слово для следующего условия в цепочке if. Его проверяют, только если предыдущие условия этой цепочки не сработали.",
    "example": "n = 0\nif n > 0:\n    print(\"Плюс\")\nelif n == 0:\n    print(\"Ноль\")",
    "expectedOutput": "Ноль",
    "details": [
      "В цепочке выбирается первая истинная ветка. Остальные проверки пропускаются.",
      "Пишется elif, а не else if. Самостоятельный elif без if недопустим."
    ],
    "aliases": [
      "иначе если",
      "else if"
    ],
    "relatedIds": [
      "if",
      "else"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "chain"
      }
    ],
    "moduleIds": [
      3
    ],
    "sourceKey": "control"
  },
  {
    "id": "else",
    "title": "else в условии",
    "category": "syntax",
    "summary": "Ключевое слово для запасной ветки if: она выполняется, когда ни одно условие этой цепочки не оказалось истинным.",
    "example": "ready = False\nif ready:\n    print(\"Пуск\")\nelse:\n    print(\"Ждём\")",
    "expectedOutput": "Ждём",
    "details": [
      "У else нет собственного условия: после него сразу ставят двоеточие.",
      "else у цикла подчиняется другому правилу; см. отдельную статью."
    ],
    "aliases": [
      "иначе",
      "запасная ветка"
    ],
    "relatedIds": [
      "if",
      "elif",
      "loop-else"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "else"
      }
    ],
    "moduleIds": [
      3
    ],
    "sourceKey": "control"
  },
  {
    "id": "def",
    "title": "def",
    "category": "syntax",
    "summary": "Ключевое слово для определения функции. Создаёт функцию и связывает её с именем; тело выполнится при вызове.",
    "example": "def bell():\n    print(\"Динь\")\n\nbell()",
    "expectedOutput": "Динь",
    "details": [
      "В заголовке нужны имя, круглые скобки и двоеточие. Тело имеет больший отступ.",
      "Определение функции и её вызов — разные действия."
    ],
    "aliases": [
      "определение функции",
      "создать функцию"
    ],
    "relatedIds": [
      "function",
      "call",
      "parameter",
      "return"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-def"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "return",
    "title": "return",
    "category": "syntax",
    "summary": "Инструкция возврата: завершает текущий вызов функции и передаёт значение в место вызова. Это не печать на экран.",
    "example": "def triple(x):\n    return x * 3\n\nanswer = triple(4)\nprint(answer)",
    "expectedOutput": "12",
    "details": [
      "return без выражения возвращает None. Обычное завершение функции без return тоже возвращает None.",
      "После return оставшиеся инструкции этого вызова не выполняются. Вне тела функции return недопустим."
    ],
    "aliases": [
      "вернуть",
      "возврат результата"
    ],
    "relatedIds": [
      "print",
      "return-value",
      "none",
      "function"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-return"
      },
      {
        "moduleId": 7,
        "lessonId": "fn-print-return"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "for",
    "title": "for",
    "category": "syntax",
    "summary": "Ключевое слово цикла, который по очереди получает элементы итерируемого объекта: например, строки, списка или range.",
    "example": "for letter in \"АУ\":\n    print(letter)",
    "expectedOutput": "А\nУ",
    "details": [
      "Имя слева от in на каждом проходе получает очередной элемент.",
      "Цикл не обязан считать числа. Изменять длину списка во время его обхода часто неудобно и рискованно."
    ],
    "aliases": [
      "цикл for",
      "перебор",
      "для каждого"
    ],
    "relatedIds": [
      "in",
      "range",
      "iteration",
      "break"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-for"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "while",
    "title": "while",
    "category": "syntax",
    "summary": "Ключевое слово цикла: перед каждым проходом проверяет условие и выполняет тело, пока условие истинно.",
    "example": "water = 2\nwhile water > 0:\n    print(water)\n    water -= 1",
    "expectedOutput": "2\n1",
    "details": [
      "Если условие ложно с самого начала, тело не выполнится ни разу.",
      "Следите, что может изменить условие: иначе цикл способен продолжаться бесконечно."
    ],
    "aliases": [
      "цикл while",
      "пока",
      "бесконечный цикл"
    ],
    "relatedIds": [
      "iteration",
      "break",
      "bool"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-while"
      },
      {
        "moduleId": 5,
        "lessonId": "loop-infinite"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "break",
    "title": "break",
    "category": "syntax",
    "summary": "Инструкция, немедленно завершающая ближайший окружающий цикл for или while.",
    "example": "for letter in \"АБВ\":\n    if letter == \"Б\":\n        break\n    print(letter)",
    "expectedOutput": "А",
    "details": [
      "Во вложенных циклах break завершает только внутренний цикл, к которому относится.",
      "При выходе через break блок else этого цикла не выполняется."
    ],
    "aliases": [
      "прервать цикл",
      "выход из цикла"
    ],
    "relatedIds": [
      "continue",
      "loop-else",
      "for"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-control"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "continue",
    "title": "continue",
    "category": "syntax",
    "summary": "Инструкция, пропускающая остаток текущей итерации ближайшего цикла. Цикл продолжает работу со следующей проверки или элемента.",
    "example": "for letter in \"АБВ\":\n    if letter == \"Б\":\n        continue\n    print(letter)",
    "expectedOutput": "А\nВ",
    "details": [
      "continue не завершает весь цикл. В while важно не пропустить изменение значения, от которого зависит условие.",
      "Сам по себе continue не отменяет else цикла."
    ],
    "aliases": [
      "следующая итерация",
      "пропустить проход"
    ],
    "relatedIds": [
      "break",
      "iteration",
      "while"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-control"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "pass",
    "title": "pass",
    "category": "syntax",
    "summary": "Пустая инструкция: ничего не делает. Нужна как временная заглушка там, где синтаксис требует непустого блока.",
    "example": "def unfinished():\n    pass\n\nprint(unfinished())",
    "expectedOutput": "None",
    "details": [
      "pass не означает ни выхода из функции, ни перехода к следующей итерации.",
      "Функция с одним pass при обычном завершении возвращает None."
    ],
    "aliases": [
      "заглушка",
      "пустой блок"
    ],
    "relatedIds": [
      "def",
      "none",
      "continue"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-print-return"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "import",
    "title": "import",
    "category": "syntax",
    "summary": "Ключевое слово для подключения модуля. После import math имя math даёт доступ к содержимому этого модуля.",
    "example": "import math\nprint(math.sqrt(16))",
    "expectedOutput": "4.0",
    "details": [
      "import — часть синтаксиса Python, а не функция и не метод.",
      "Для math установка пакетов не нужна: это стандартная библиотека. Имена регистрозависимы."
    ],
    "aliases": [
      "импорт",
      "подключить модуль",
      "библиотека"
    ],
    "relatedIds": [
      "math",
      "isclose",
      "name-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "control"
  },
  {
    "id": "loop-else",
    "title": "else у цикла",
    "category": "syntax",
    "summary": "Блок else у for или while выполняется при штатном завершении цикла: элементы кончились или условие стало ложным. Выход через break его пропускает.",
    "example": "for letter in \"А\":\n    print(letter)\nelse:\n    print(\"Обход завершён\")",
    "expectedOutput": "А\nОбход завершён",
    "details": [
      "else выполняется и при нуле итераций, если не произошло другого выхода из цикла.",
      "Это не ветка «цикл не выполнялся». Необработанное исключение или return из функции также не приводят к выполнению этого else."
    ],
    "aliases": [
      "for else",
      "while else",
      "иначе у цикла",
      "завершение цикла"
    ],
    "relatedIds": [
      "else",
      "break",
      "continue"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-else"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "indentation",
    "title": "Отступ",
    "category": "syntax",
    "summary": "Пробелы или табуляция в начале строки показывают вложенность блоков Python. Строки одного блока должны иметь согласованные отступы.",
    "example": "if True:\n    print(\"Внутри\")\nprint(\"Снаружи\")",
    "expectedOutput": "Внутри\nСнаружи",
    "details": [
      "Четыре пробела на уровень — рекомендуемый стиль, а не единственная синтаксически допустимая ширина.",
      "Не смешивайте табуляцию и пробелы. После заголовка с двоеточием нужен блок с большим отступом."
    ],
    "aliases": [
      "отступы",
      "четыре пробела",
      "вложенный блок"
    ],
    "relatedIds": [
      "indentation-error",
      "tab-error",
      "if"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "indent"
      }
    ],
    "moduleIds": [
      3
    ],
    "sourceKey": "control"
  },
  {
    "id": "assign",
    "title": "=",
    "category": "operators",
    "summary": "Присваивание связывает имя с объектом. Одиночный знак = не проверяет равенство.",
    "example": "tickets = 3\ntickets = tickets + 2\nprint(tickets)",
    "expectedOutput": "5",
    "details": [
      "Справа сначала вычисляется выражение, затем результат связывается с именем слева.",
      "Переприсваивание имени не обязательно изменяет прежний объект. Для сравнения используют ==."
    ],
    "aliases": [
      "присваивание",
      "один знак равно"
    ],
    "relatedIds": [
      "equal",
      "variable",
      "reference"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-assignment"
      },
      {
        "moduleId": 1,
        "lessonId": "v-reassign"
      }
    ],
    "moduleIds": [
      1
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "equal",
    "title": "==",
    "category": "operators",
    "summary": "Оператор сравнения на равенство значений. Для встроенных типов в примерах курса результат — True или False.",
    "example": "print(8 == 8)\nprint(8 == \"8\")",
    "expectedOutput": "True\nFalse",
    "details": [
      "Сравнение не меняет значения переменных. == отличается от = и от проверки идентичности is.",
      "Пользовательские классы могут задавать своё поведение сравнения; в базовом курсе используются встроенные типы."
    ],
    "aliases": [
      "равенство",
      "равно",
      "два знака равно"
    ],
    "relatedIds": [
      "assign",
      "is",
      "not-equal",
      "isclose"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "not-equal",
    "title": "!=",
    "category": "operators",
    "summary": "Оператор сравнения на неравенство значений.",
    "example": "print(\"лес\" != \"Лес\")",
    "expectedOutput": "True",
    "details": [
      "Регистр букв в строках имеет значение.",
      "В Python пишут !=; варианты !== и <> здесь не подходят."
    ],
    "aliases": [
      "не равно",
      "неравенство"
    ],
    "relatedIds": [
      "equal",
      "str"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      },
      {
        "moduleId": 2,
        "lessonId": "c-strings"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "less",
    "title": "<",
    "category": "operators",
    "summary": "Строго меньше: равные значения не проходят проверку.",
    "example": "print(4 < 4)\nprint(3 < 4)",
    "expectedOutput": "False\nTrue",
    "details": [
      "Сравнивать можно совместимые значения. Порядок между числом и строкой, например 3 < \"4\", вызывает TypeError.",
      "В цепочке 1 < x <= 9 должны выполниться обе проверки; среднее выражение вычисляется один раз."
    ],
    "aliases": [
      "меньше",
      "строго меньше"
    ],
    "relatedIds": [
      "equal",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      },
      {
        "moduleId": 2,
        "lessonId": "c-chain"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "greater",
    "title": ">",
    "category": "operators",
    "summary": "Строго больше: равные значения не проходят проверку.",
    "example": "print(9 > 7)",
    "expectedOutput": "True",
    "details": [
      "Сравнивать можно совместимые значения. Порядок между числом и строкой, например 3 < \"4\", вызывает TypeError.",
      "В цепочке 1 < x <= 9 должны выполниться обе проверки; среднее выражение вычисляется один раз."
    ],
    "aliases": [
      "больше",
      "строго больше"
    ],
    "relatedIds": [
      "equal",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      },
      {
        "moduleId": 2,
        "lessonId": "c-chain"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "less-equal",
    "title": "<=",
    "category": "operators",
    "summary": "Меньше или равно: граничное значение тоже подходит.",
    "example": "print(4 <= 4)",
    "expectedOutput": "True",
    "details": [
      "Сравнивать можно совместимые значения. Порядок между числом и строкой, например 3 < \"4\", вызывает TypeError.",
      "В цепочке 1 < x <= 9 должны выполниться обе проверки; среднее выражение вычисляется один раз."
    ],
    "aliases": [
      "меньше или равно",
      "не больше"
    ],
    "relatedIds": [
      "equal",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      },
      {
        "moduleId": 2,
        "lessonId": "c-chain"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "greater-equal",
    "title": ">=",
    "category": "operators",
    "summary": "Больше или равно: граничное значение тоже подходит.",
    "example": "print(7 >= 7)",
    "expectedOutput": "True",
    "details": [
      "Сравнивать можно совместимые значения. Порядок между числом и строкой, например 3 < \"4\", вызывает TypeError.",
      "В цепочке 1 < x <= 9 должны выполниться обе проверки; среднее выражение вычисляется один раз."
    ],
    "aliases": [
      "больше или равно",
      "не меньше"
    ],
    "relatedIds": [
      "equal",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-operators"
      },
      {
        "moduleId": 2,
        "lessonId": "c-chain"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "and",
    "title": "and",
    "category": "operators",
    "summary": "Логический оператор «и» с коротким замыканием: возвращает первый операнд, если он ложный, иначе второй.",
    "example": "print(0 and \"лес\")\nprint(2 and \"лес\")",
    "expectedOutput": "0\nлес",
    "details": [
      "and возвращает один из операндов, не обязательно bool. Для двух bool действует привычное логическое «и».",
      "Если первый операнд ложный, второй не вычисляется. Сравнения связываются сильнее and."
    ],
    "aliases": [
      "и",
      "логическое и",
      "короткое замыкание"
    ],
    "relatedIds": [
      "or",
      "not",
      "bool"
    ],
    "lessons": [
      {
        "moduleId": 4,
        "lessonId": "l-operators"
      },
      {
        "moduleId": 4,
        "lessonId": "l-short"
      },
      {
        "moduleId": 4,
        "lessonId": "l-values"
      }
    ],
    "moduleIds": [
      4
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "or",
    "title": "or",
    "category": "operators",
    "summary": "Логический оператор «или» с коротким замыканием: возвращает первый операнд, если он истинный, иначе второй.",
    "example": "print(\"лес\" or \"поле\")\nprint(\"\" or \"поле\")",
    "expectedOutput": "лес\nполе",
    "details": [
      "Результат не обязан иметь тип bool. Если первого истинного операнда достаточно, второй не вычисляется.",
      "Выражение color == \"белый\" or \"чёрный\" не сравнивает color с двумя строками. Каждое сравнение записывают полностью."
    ],
    "aliases": [
      "или",
      "логическое или"
    ],
    "relatedIds": [
      "and",
      "not",
      "bool"
    ],
    "lessons": [
      {
        "moduleId": 4,
        "lessonId": "l-operators"
      },
      {
        "moduleId": 4,
        "lessonId": "l-short"
      },
      {
        "moduleId": 4,
        "lessonId": "l-priority"
      }
    ],
    "moduleIds": [
      4
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "not",
    "title": "not",
    "category": "operators",
    "summary": "Логическое отрицание. Возвращает bool: True для ложного операнда и False для истинного.",
    "example": "print(not [])\nprint(not \"лес\")",
    "expectedOutput": "True\nFalse",
    "details": [
      "В отличие от and и or, результат not всегда bool.",
      "Среди логических операторов приоритет: not, затем and, затем or. Сравнения связываются сильнее not."
    ],
    "aliases": [
      "не",
      "отрицание",
      "логическое не"
    ],
    "relatedIds": [
      "and",
      "or",
      "bool"
    ],
    "lessons": [
      {
        "moduleId": 4,
        "lessonId": "l-operators"
      }
    ],
    "moduleIds": [
      4
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "in",
    "title": "in",
    "category": "operators",
    "summary": "В выражении проверяет принадлежность: есть ли значение в контейнере. В заголовке for то же ключевое слово отделяет цель цикла от итерируемого объекта.",
    "example": "print(\"м\" in \"дом\")\nprint(6 in [2, 4])",
    "expectedOutput": "True\nFalse",
    "details": [
      "У списка проверяются элементы, у строки — подстрока.",
      "not in означает отсутствие. for x in items — синтаксис цикла, а не отдельная проверка с результатом bool."
    ],
    "aliases": [
      "принадлежность",
      "содержится",
      "входит"
    ],
    "relatedIds": [
      "for",
      "list",
      "str"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-for"
      },
      {
        "moduleId": 6,
        "lessonId": "list-intro"
      }
    ],
    "moduleIds": [
      5,
      6
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "is",
    "title": "is",
    "category": "operators",
    "summary": "Проверяет, являются ли два выражения ссылками на один и тот же объект. Это отличается от равенства значений.",
    "example": "a = []\nb = []\nprint(a == b)\nprint(a is b)\nprint(None is None)",
    "expectedOutput": "True\nFalse\nTrue",
    "details": [
      "Отсутствие значения обычно проверяют как value is None или value is not None.",
      "Не используйте is вместо == для сравнения чисел и строк: особенности повторного использования объектов не являются правилом равенства."
    ],
    "aliases": [
      "идентичность",
      "тот же объект",
      "is not"
    ],
    "relatedIds": [
      "equal",
      "none",
      "reference"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-none"
      },
      {
        "moduleId": 6,
        "lessonId": "list-relations"
      }
    ],
    "moduleIds": [
      1,
      6
    ],
    "sourceKey": "expressions"
  },
  {
    "id": "int",
    "title": "int / int()",
    "category": "types",
    "summary": "Тип целых чисел и встроенный конструктор для преобразования подходящих значений в целое число.",
    "example": "print(int(\"14\"))\nprint(int(3.9))",
    "expectedOutput": "14\n3",
    "details": [
      "int от float отбрасывает дробную часть в сторону нуля; это не округление к ближайшему.",
      "Строка \"3.9\" не является записью целого для int() и вызовет ValueError."
    ],
    "aliases": [
      "целое",
      "целое число",
      "int()",
      "преобразование в число"
    ],
    "relatedIds": [
      "float",
      "type",
      "value-error",
      "input"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-types"
      },
      {
        "moduleId": 1,
        "lessonId": "v-convert"
      }
    ],
    "moduleIds": [
      1
    ],
    "sourceKey": "types"
  },
  {
    "id": "float",
    "title": "float / float()",
    "category": "types",
    "summary": "Тип чисел с плавающей точкой. Многие десятичные дроби представляются в нём приближённо.",
    "example": "print(0.1 + 0.2)\nprint(float(\"2.5\"))",
    "expectedOutput": "0.30000000000000004\n2.5",
    "details": [
      "Погрешность связана с двоичным представлением и округлением вычислений; это не случайная поломка Python.",
      "Для подходящих приближённых сравнений используют math.isclose() с допусками, выбранными по смыслу задачи. Десятичный разделитель в коде — точка."
    ],
    "aliases": [
      "дробное число",
      "вещественное число",
      "float()",
      "плавающая точка"
    ],
    "relatedIds": [
      "isclose",
      "equal",
      "int"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-types"
      },
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      1,
      2
    ],
    "sourceKey": "types"
  },
  {
    "id": "str",
    "title": "str / str()",
    "category": "types",
    "summary": "Тип строк: неизменяемых последовательностей символов Unicode. str() создаёт строковое представление объекта.",
    "example": "print(str(17) + \" дней\")\nprint(\"А\" == \"а\")",
    "expectedOutput": "17 дней\nFalse",
    "details": [
      "Строковый литерал записывают в кавычках. \"17\" и 17 имеют разные типы.",
      "Регистр имеет значение. Индексация строки обращается к кодовым точкам, не обязательно к целым видимым символам."
    ],
    "aliases": [
      "строка",
      "текст",
      "str()",
      "кавычки"
    ],
    "relatedIds": [
      "int",
      "equal",
      "index"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-types"
      },
      {
        "moduleId": 2,
        "lessonId": "c-strings"
      }
    ],
    "moduleIds": [
      1,
      2
    ],
    "sourceKey": "types"
  },
  {
    "id": "bool",
    "title": "bool, True и False",
    "category": "types",
    "summary": "bool — логический тип с двумя значениями: True и False. bool(x) определяет истинность объекта.",
    "example": "print(bool(0))\nprint(bool(\"False\"))",
    "expectedOutput": "False\nTrue",
    "details": [
      "Нули, None и пустые встроенные коллекции ложны; непустая строка \"False\" истинна.",
      "True и False пишут с заглавной буквы без кавычек. bool — подкласс int, поэтому True == 1, хотя это разные понятия."
    ],
    "aliases": [
      "логический тип",
      "истина",
      "ложь",
      "true",
      "false",
      "bool()",
      "truthy",
      "falsy"
    ],
    "relatedIds": [
      "and",
      "or",
      "not",
      "none"
    ],
    "lessons": [
      {
        "moduleId": 4,
        "lessonId": "l-intro"
      },
      {
        "moduleId": 4,
        "lessonId": "l-values"
      }
    ],
    "moduleIds": [
      4
    ],
    "sourceKey": "types"
  },
  {
    "id": "list",
    "title": "list / list()",
    "category": "types",
    "summary": "Тип изменяемой последовательности. Список хранит элементы в порядке и позволяет добавлять, удалять и заменять их.",
    "example": "items = [\"лук\", \"мёд\"]\nitems[0] = \"чай\"\nprint(items)",
    "expectedOutput": "['чай', 'мёд']",
    "details": [
      "Индексы начинаются с нуля. В одном списке могут быть объекты разных типов.",
      "Присваивание b = a не создаёт копию списка."
    ],
    "aliases": [
      "список",
      "массив",
      "list()",
      "квадратные скобки"
    ],
    "relatedIds": [
      "index",
      "append",
      "mutable",
      "reference"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-intro"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "types"
  },
  {
    "id": "none",
    "title": "None",
    "category": "types",
    "summary": "Специальное значение для обозначения отсутствия значения. Единственный экземпляр типа NoneType; это не ноль, не False и не строка \"None\".",
    "example": "value = None\nprint(value is None)\nprint(type(value).__name__)",
    "expectedOutput": "True\nNoneType",
    "details": [
      "Обычно проверяют через is None. В условии None считается ложным.",
      "print() и многие методы изменения списков возвращают None. Функция без явного результата тоже возвращает None при обычном завершении."
    ],
    "aliases": [
      "отсутствие значения",
      "пустое значение",
      "nonetype",
      "ничего"
    ],
    "relatedIds": [
      "is",
      "return",
      "print",
      "append"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-none"
      },
      {
        "moduleId": 7,
        "lessonId": "fn-print-return"
      }
    ],
    "moduleIds": [
      1,
      7
    ],
    "sourceKey": "types"
  },
  {
    "id": "print",
    "title": "print()",
    "category": "builtins",
    "summary": "Встроенная функция, выводящая текстовое представление объектов в поток вывода, обычно на экран. Её собственный результат — None.",
    "example": "result = print(\"Письмо\")\nprint(result)",
    "expectedOutput": "Письмо\nNone",
    "details": [
      "По умолчанию объекты разделяются пробелом (sep), а вывод заканчивается переводом строки (end).",
      "Печать результата не заменяет return: вызывающий код не получает напечатанное как значение вызова."
    ],
    "aliases": [
      "печать",
      "вывод",
      "напечатать",
      "stdout"
    ],
    "relatedIds": [
      "return",
      "none",
      "return-value"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-print-return"
      },
      {
        "moduleId": 1,
        "lessonId": "v-concept"
      }
    ],
    "moduleIds": [
      7,
      1
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "input",
    "title": "input()",
    "category": "builtins",
    "summary": "Встроенная функция для чтения одной строки ввода. Возвращает строку без завершающего перевода строки.",
    "example": "answer = input()\nprint(type(answer).__name__)",
    "expectedOutput": "str",
    "details": [
      "Для этого примера введите 27 и нажмите Enter. Введённое число всё равно сначала является строкой.",
      "Для числовых вычислений нужно подходящее преобразование, например int(); некорректный текст может вызвать ValueError."
    ],
    "aliases": [
      "ввод",
      "ввод пользователя",
      "прочитать строку"
    ],
    "relatedIds": [
      "str",
      "int",
      "value-error"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-convert"
      }
    ],
    "moduleIds": [
      1
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "len",
    "title": "len()",
    "category": "builtins",
    "summary": "Встроенная функция, возвращающая количество элементов объекта, если объект поддерживает определение длины.",
    "example": "tools = [\"пила\", \"молоток\"]\nprint(len(tools))",
    "expectedOutput": "2",
    "details": [
      "Длина списка и индекс последнего элемента различаются: у непустого списка последний индекс равен len(items) - 1.",
      "У пустого списка длина 0, но последнего элемента нет. У строки len считает кодовые точки, а не всегда видимые символы."
    ],
    "aliases": [
      "длина списка",
      "количество элементов",
      "длина",
      "размер списка"
    ],
    "relatedIds": [
      "index",
      "list",
      "index-error"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-length"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "range",
    "title": "range()",
    "category": "builtins",
    "summary": "Встроенный тип и конструктор неизменяемой последовательности целых чисел. Часто используется для числового перебора в for.",
    "example": "print(list(range(2, 9, 3)))",
    "expectedOutput": "[2, 5, 8]",
    "details": [
      "Форма range(start, stop, step): start включён, stop не включён. По умолчанию start = 0, step = 1.",
      "Шаг может быть отрицательным, но не нулевым. range — не готовый список и не создаёт список всех чисел в памяти."
    ],
    "aliases": [
      "диапазон",
      "шаг",
      "предел цикла"
    ],
    "relatedIds": [
      "for",
      "int",
      "iteration"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-range"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "type",
    "title": "type()",
    "category": "builtins",
    "summary": "В форме type(obj) возвращает тип объекта. Помогает отличить число, строку, список и другие значения.",
    "example": "print(type(\"9\").__name__)\nprint(type(9).__name__)",
    "expectedOutput": "str\nint",
    "details": [
      "Тип принадлежит объекту, а имя может позже ссылаться на объект другого типа.",
      "Здесь рассматривается форма с одним аргументом. Другая форма type() для создания классов выходит за рамки курса."
    ],
    "aliases": [
      "тип объекта",
      "проверить тип"
    ],
    "relatedIds": [
      "int",
      "str",
      "variable"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-type"
      }
    ],
    "moduleIds": [
      1
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "enumerate",
    "title": "enumerate()",
    "category": "builtins",
    "summary": "Встроенная функция для перебора пар «номер, элемент». Нумерация по умолчанию начинается с нуля.",
    "example": "for number, item in enumerate([\"чай\", \"мёд\"], start=1):\n    print(number, item)",
    "expectedOutput": "1 чай\n2 мёд",
    "details": [
      "start меняет выдаваемые номера, но не индексы исходного списка.",
      "enumerate возвращает итератор; его можно использовать в for без создания промежуточного списка."
    ],
    "aliases": [
      "перебор с номером",
      "нумерация"
    ],
    "relatedIds": [
      "for",
      "index",
      "iteration"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-collections"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "builtins"
  },
  {
    "id": "append",
    "title": "list.append()",
    "category": "methods",
    "summary": "Метод списка: добавляет один объект в конец существующего списка. Возвращает None.",
    "example": "items = [1]\nresult = items.append([2, 3])\nprint(items)\nprint(result)",
    "expectedOutput": "[1, [2, 3]]\nNone",
    "details": [
      "Список как аргумент добавляется одним вложенным элементом. Для добавления его элементов по отдельности есть extend().",
      "Не пишите items = items.append(x): тогда имя items будет связано с None."
    ],
    "aliases": [
      "append",
      "append()",
      "добавить в конец"
    ],
    "relatedIds": [
      "extend",
      "none",
      "list",
      "mutable"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-add"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "insert",
    "title": "list.insert()",
    "category": "methods",
    "summary": "Метод списка: вставляет один объект перед указанной позицией и возвращает None.",
    "example": "items = [\"А\", \"В\"]\nitems.insert(1, \"Б\")\nprint(items)",
    "expectedOutput": "['А', 'Б', 'В']",
    "details": [
      "Последующие элементы сдвигаются. Слишком большой индекс приводит к вставке в конец, а слишком маленький — в начало.",
      "insert изменяет тот же список; это не создание копии."
    ],
    "aliases": [
      "insert",
      "insert()",
      "вставка",
      "вставить"
    ],
    "relatedIds": [
      "index",
      "append",
      "mutable"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-add"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "extend",
    "title": "list.extend()",
    "category": "methods",
    "summary": "Метод списка: добавляет элементы итерируемого объекта по одному в конец списка. Возвращает None.",
    "example": "items = [1]\nitems.extend([2, 3])\nprint(items)",
    "expectedOutput": "[1, 2, 3]",
    "details": [
      "В отличие от append(), extend([2, 3]) добавляет два элемента.",
      "Строка тоже итерируема: extend(\"аб\") добавит два символа. Число само по себе не подходит и вызовет TypeError."
    ],
    "aliases": [
      "extend",
      "extend()",
      "расширить список"
    ],
    "relatedIds": [
      "append",
      "iteration",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-add"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "pop",
    "title": "list.pop()",
    "category": "methods",
    "summary": "Метод списка: удаляет элемент по индексу и возвращает удалённое значение. Без аргумента удаляет последний элемент.",
    "example": "items = [\"чай\", \"сок\", \"вода\"]\nremoved = items.pop(1)\nprint(removed)\nprint(items)",
    "expectedOutput": "сок\n['чай', 'вода']",
    "details": [
      "Индекс может быть отрицательным. Пустой список или недопустимый индекс вызывают IndexError.",
      "pop удаляет по позиции, а remove — по значению."
    ],
    "aliases": [
      "pop",
      "pop()",
      "удалить по индексу",
      "изъять"
    ],
    "relatedIds": [
      "remove",
      "index",
      "index-error"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-remove"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "remove",
    "title": "list.remove()",
    "category": "methods",
    "summary": "Метод списка: удаляет первый элемент, равный указанному значению. Возвращает None.",
    "example": "items = [\"чай\", \"сок\", \"чай\"]\nitems.remove(\"чай\")\nprint(items)",
    "expectedOutput": "['сок', 'чай']",
    "details": [
      "Если равного элемента нет, возникает ValueError.",
      "remove(1) ищет значение 1, а не элемент под индексом 1. Для позиции используют pop() или del."
    ],
    "aliases": [
      "remove",
      "remove()",
      "удалить по значению"
    ],
    "relatedIds": [
      "pop",
      "value-error",
      "none"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-remove"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "copy",
    "title": "list.copy()",
    "category": "methods",
    "summary": "Метод списка: создаёт поверхностную копию. Внешний список новый, но вложенные объекты остаются общими.",
    "example": "a = [[1]]\nb = a.copy()\nb[0].append(2)\nprint(a)\nprint(a is b)",
    "expectedOutput": "[[1, 2]]\nFalse",
    "details": [
      "Копия через a[:] тоже поверхностная. Изменение вложенного списка видно через обе внешние копии.",
      "Если добавить элемент только во внешний b, внешний a не изменится. Глубокое копирование — отдельная тема."
    ],
    "aliases": [
      "copy",
      "copy()",
      "копия списка",
      "поверхностная копия"
    ],
    "relatedIds": [
      "reference",
      "mutable",
      "slice",
      "is"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-relations"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "lists"
  },
  {
    "id": "math",
    "title": "Модуль math",
    "category": "libraries",
    "summary": "Модуль стандартной библиотеки Python с математическими функциями и константами. Его подключают через import math.",
    "example": "import math\nprint(math.sqrt(81))",
    "expectedOutput": "9.0",
    "details": [
      "После импорта обращаются к именам через точку: math.sqrt, math.isclose.",
      "Импорт модуля не означает импорт всех его имён напрямую: один isclose без соответствующего импорта не появится."
    ],
    "aliases": [
      "math",
      "математический модуль",
      "стандартная библиотека"
    ],
    "relatedIds": [
      "import",
      "isclose",
      "name-error"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "math"
  },
  {
    "id": "isclose",
    "title": "math.isclose()",
    "category": "libraries",
    "summary": "Функция модуля math: проверяет, достаточно ли близки два числа при выбранных относительном и абсолютном допусках.",
    "example": "import math\na = 0.4 + 0.2\nb = 0.6\nprint(a == b)\nprint(math.isclose(a, b))",
    "expectedOutput": "False\nTrue",
    "details": [
      "float может приближённо представлять десятичные дроби; округление возникает и при вычислениях. Близость не означает точное математическое равенство.",
      "rel_tol — допуск относительно масштаба сравниваемых чисел; по умолчанию 1e-9. abs_tol — абсолютный допуск в единицах этих чисел; по умолчанию 0.0. Допуски выбирают по смыслу задачи.",
      "Для конечных чисел проверяется abs(a - b) <= max(rel_tol * max(abs(a), abs(b)), abs_tol). При сравнении с нулём часто нужен ненулевой abs_tol: math.isclose(1e-12, 0, abs_tol=1e-9) даёт True.",
      "NaN не близок ни к чему; бесконечность близка только самой себе с тем же знаком. Для функции нужен import math."
    ],
    "aliases": [
      "isclose",
      "isclose()",
      "близость чисел",
      "сравнение с допуском",
      "приблизительное равенство"
    ],
    "relatedIds": [
      "float",
      "import",
      "math",
      "relative-tolerance",
      "absolute-tolerance",
      "equal"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "math"
  },
  {
    "id": "relative-tolerance",
    "title": "Относительный допуск · rel_tol",
    "category": "libraries",
    "summary": "Допустимое различие чисел по отношению к их масштабу. В math.isclose() задаётся параметром rel_tol.",
    "example": "import math\nprint(math.isclose(1000, 1001, rel_tol=0.002))",
    "expectedOutput": "True",
    "details": [
      "В этом примере допустимое относительное различие — 0.2%. Это доля, а не число процентов.",
      "Относительный допуск не равен измеренной ошибке; это выбранная граница допустимого различия. Около нуля важен абсолютный допуск."
    ],
    "aliases": [
      "rel_tol",
      "относительная погрешность",
      "относительная точность"
    ],
    "relatedIds": [
      "isclose",
      "absolute-tolerance",
      "float"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "math"
  },
  {
    "id": "absolute-tolerance",
    "title": "Абсолютный допуск · abs_tol",
    "category": "libraries",
    "summary": "Допустимое различие в тех же единицах, что и сравниваемые числа. В math.isclose() задаётся параметром abs_tol.",
    "example": "import math\nprint(math.isclose(1e-12, 0.0, abs_tol=1e-9))",
    "expectedOutput": "True",
    "details": [
      "Помогает сравнивать очень малые значения с нулём, когда одного относительного допуска недостаточно.",
      "Допуск — выбранная граница, а не обещание точного равенства и не измеренная погрешность. Отрицательный abs_tol недопустим."
    ],
    "aliases": [
      "abs_tol",
      "абсолютная погрешность",
      "сравнение с нулём"
    ],
    "relatedIds": [
      "isclose",
      "relative-tolerance",
      "float"
    ],
    "lessons": [
      {
        "moduleId": 2,
        "lessonId": "c-numbers"
      }
    ],
    "moduleIds": [
      2
    ],
    "sourceKey": "math"
  },
  {
    "id": "syntax-error",
    "title": "SyntaxError",
    "category": "errors",
    "summary": "Класс исключения: Python не смог разобрать запись программы по правилам языка. Такая программа не начинает обычное выполнение.",
    "example": "if True:\n    print(\"Да\")",
    "expectedOutput": "Да",
    "details": [
      "В сообщении проверьте номер строки, текст и указатель места ошибки. Причина иногда находится на предыдущей строке: например, незакрытая скобка.",
      "invalid syntax означает «недопустимая запись». Точное сообщение и положение указателя зависят от версии Python."
    ],
    "aliases": [
      "ошибка синтаксиса",
      "invalid syntax",
      "expected colon",
      "expected :"
    ],
    "relatedIds": [
      "indentation-error",
      "if"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "indent"
      }
    ],
    "moduleIds": [
      3
    ],
    "incorrectExample": "if True\n    print(\"Да\")",
    "errorMessage": "SyntaxError: expected ':'",
    "sourceKey": "exceptions"
  },
  {
    "id": "indentation-error",
    "title": "IndentationError",
    "category": "errors",
    "summary": "Класс исключения, подкласс SyntaxError: нарушена структура отступов. expected an indented block означает «ожидался блок с большим отступом».",
    "example": "if True:\n    print(\"В архиве тихо\")",
    "expectedOutput": "В архиве тихо",
    "details": [
      "После строки с двоеточием Python ожидает вложенный блок. unexpected indent означает лишний отступ, unindent does not match any outer indentation level — возврат к несогласованному уровню.",
      "Четыре пробела — рекомендуемый стиль. Для синтаксиса важны вложенность и согласованность уровней; не смешивайте табуляцию и пробелы.",
      "Это учебный пример структуры блока. Справочник не исправляет текст текущего задания."
    ],
    "aliases": [
      "ошибка отступа",
      "expected an indented block",
      "unexpected indent",
      "unindent does not match",
      "отступ"
    ],
    "relatedIds": [
      "indentation",
      "tab-error",
      "syntax-error"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "indent"
      }
    ],
    "moduleIds": [
      3
    ],
    "incorrectExample": "if True:\nprint(\"В архиве тихо\")",
    "errorMessage": "IndentationError: expected an indented block",
    "sourceKey": "exceptions"
  },
  {
    "id": "tab-error",
    "title": "TabError",
    "category": "errors",
    "summary": "Класс исключения, подкласс IndentationError: табуляция и пробелы смешаны так, что вложенность зависит от их трактовки.",
    "example": "if True:\n    print(\"А\")\n    print(\"Б\")",
    "expectedOutput": "А\nБ",
    "details": [
      "inconsistent use of tabs and spaces in indentation означает несогласованное использование табуляции и пробелов в отступах.",
      "Проверьте невидимые символы в начале строк. В редакторе учебника клавиша Tab вводит четыре пробела."
    ],
    "aliases": [
      "табуляция",
      "tabs and spaces",
      "inconsistent use"
    ],
    "relatedIds": [
      "indentation-error",
      "indentation"
    ],
    "lessons": [
      {
        "moduleId": 3,
        "lessonId": "indent"
      }
    ],
    "moduleIds": [
      3
    ],
    "incorrectExample": "if True:\n\tprint(\"А\")\n        print(\"Б\")",
    "errorMessage": "TabError: inconsistent use of tabs and spaces in indentation",
    "sourceKey": "exceptions"
  },
  {
    "id": "name-error",
    "title": "NameError",
    "category": "errors",
    "summary": "Класс исключения: Python не нашёл имя в доступных областях видимости.",
    "example": "message = \"Почта\"\nprint(message)",
    "expectedOutput": "Почта",
    "details": [
      "name ... is not defined означает «имя не определено». Проверьте написание, регистр и то, выполнено ли присваивание или импорт.",
      "Локальное имя функции обычно недоступно снаружи. Строка без кавычек воспринимается как имя."
    ],
    "aliases": [
      "имя не определено",
      "is not defined",
      "неизвестное имя"
    ],
    "relatedIds": [
      "variable",
      "scope",
      "import"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-names"
      },
      {
        "moduleId": 7,
        "lessonId": "fn-scope"
      }
    ],
    "moduleIds": [
      1,
      7
    ],
    "incorrectExample": "print(message)",
    "errorMessage": "NameError: name 'message' is not defined",
    "sourceKey": "exceptions"
  },
  {
    "id": "unbound-local-error",
    "title": "UnboundLocalError",
    "category": "errors",
    "summary": "Класс исключения, подкласс NameError: внутри функции обращаются к локальному имени до присваивания ему значения.",
    "example": "def step(counter):\n    return counter + 1\n\nprint(step(3))",
    "expectedOutput": "4",
    "details": [
      "Если в теле функции есть присваивание имени, оно обычно считается локальным для всего тела, кроме специальных объявлений global/nonlocal.",
      "cannot access local variable ... where it is not associated with a value означает, что локальное имя ещё не связано со значением. Передача данных параметром и возврат результата часто делают зависимости яснее."
    ],
    "aliases": [
      "локальная переменная до присваивания",
      "local variable",
      "referenced before assignment"
    ],
    "relatedIds": [
      "scope",
      "parameter",
      "return",
      "name-error"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-scope"
      }
    ],
    "moduleIds": [
      7
    ],
    "incorrectExample": "counter = 3\ndef step():\n    counter = counter + 1\nstep()",
    "errorMessage": "UnboundLocalError: cannot access local variable 'counter' where it is not associated with a value",
    "sourceKey": "exceptions"
  },
  {
    "id": "type-error",
    "title": "TypeError",
    "category": "errors",
    "summary": "Класс исключения: операция или вызов получили объект неподходящего типа либо неподходящие аргументы.",
    "example": "print(\"Вес: \" + str(6))",
    "expectedOutput": "Вес: 6",
    "details": [
      "can only concatenate str ... to str означает, что строку пытались соединить через + с объектом другого типа.",
      "Также встречается при лишних или пропущенных аргументах функции, попытке вызвать число и неподдерживаемых операциях. Важен весь текст сообщения, а не только класс."
    ],
    "aliases": [
      "неподходящий тип",
      "ошибка типа",
      "unsupported operand",
      "not callable",
      "missing required positional argument",
      "can only concatenate"
    ],
    "relatedIds": [
      "type",
      "str",
      "argument",
      "none"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-convert"
      },
      {
        "moduleId": 7,
        "lessonId": "fn-arguments"
      }
    ],
    "moduleIds": [
      1,
      7
    ],
    "incorrectExample": "print(\"Вес: \" + 6)",
    "errorMessage": "TypeError: can only concatenate str (not \"int\") to str",
    "sourceKey": "exceptions"
  },
  {
    "id": "value-error",
    "title": "ValueError",
    "category": "errors",
    "summary": "Класс исключения: тип аргумента подходит, но само значение недопустимо для этой операции.",
    "example": "print(int(\"23\"))",
    "expectedOutput": "23",
    "details": [
      "invalid literal for int() означает, что текст не является подходящей записью целого.",
      "ValueError также возможен при remove() отсутствующего элемента или нулевом шаге range(). Одинаковый класс не означает одинаковую причину."
    ],
    "aliases": [
      "недопустимое значение",
      "invalid literal",
      "not in list"
    ],
    "relatedIds": [
      "int",
      "remove",
      "range"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-convert"
      },
      {
        "moduleId": 6,
        "lessonId": "list-remove"
      }
    ],
    "moduleIds": [
      1,
      6
    ],
    "incorrectExample": "print(int(\"груша\"))",
    "errorMessage": "ValueError: invalid literal for int() with base 10: 'груша'",
    "sourceKey": "exceptions"
  },
  {
    "id": "index-error",
    "title": "IndexError",
    "category": "errors",
    "summary": "Класс исключения: индекс выходит за допустимые позиции последовательности.",
    "example": "letters = [\"А\", \"Б\"]\nprint(letters[1])",
    "expectedOutput": "Б",
    "details": [
      "list index out of range означает, что по этому индексу нет элемента. При длине 2 неотрицательные индексы — 0 и 1.",
      "Отрицательные индексы тоже ограничены длиной. У пустого списка нет элемента [-1]. Срез с далёкой границей обычно просто ограничивается длиной и IndexError не вызывает."
    ],
    "aliases": [
      "индекс вне диапазона",
      "list index out of range",
      "pop from empty list"
    ],
    "relatedIds": [
      "index",
      "len",
      "slice",
      "pop"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-index"
      },
      {
        "moduleId": 6,
        "lessonId": "list-negative"
      }
    ],
    "moduleIds": [
      6
    ],
    "incorrectExample": "letters = [\"А\", \"Б\"]\nprint(letters[2])",
    "errorMessage": "IndexError: list index out of range",
    "sourceKey": "exceptions"
  },
  {
    "id": "zero-division-error",
    "title": "ZeroDivisionError",
    "category": "errors",
    "summary": "Класс исключения: выполнено деление или взятие остатка с нулевым делителем.",
    "example": "divisor = 3\nprint(12 / divisor)",
    "expectedOutput": "4.0",
    "details": [
      "division by zero означает «деление на ноль». Проверьте значение делителя к моменту выполнения.",
      "Проверка до деления может его предотвратить. Проверка после уже выполненного деления слишком поздняя."
    ],
    "aliases": [
      "деление на ноль",
      "division by zero",
      "modulo by zero"
    ],
    "relatedIds": [
      "and",
      "if"
    ],
    "lessons": [
      {
        "moduleId": 4,
        "lessonId": "l-short"
      }
    ],
    "moduleIds": [
      4
    ],
    "incorrectExample": "print(12 / 0)",
    "errorMessage": "ZeroDivisionError: division by zero",
    "sourceKey": "exceptions"
  },
  {
    "id": "attribute-error",
    "title": "AttributeError",
    "category": "errors",
    "summary": "Класс исключения: у объекта нет запрошенного атрибута или метода.",
    "example": "items = []\nitems.append(4)\nprint(items)",
    "expectedOutput": "[4]",
    "details": [
      "object has no attribute означает «у объекта нет такого атрибута». В Python у списка есть append(), а не push().",
      "Если сообщение называет NoneType, проверьте, не присвоен ли переменной результат метода, возвращающего None."
    ],
    "aliases": [
      "нет атрибута",
      "has no attribute",
      "метод не найден"
    ],
    "relatedIds": [
      "append",
      "none",
      "type"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-add"
      }
    ],
    "moduleIds": [
      6
    ],
    "incorrectExample": "items = []\nitems.push(4)",
    "errorMessage": "AttributeError: 'list' object has no attribute 'push'",
    "sourceKey": "exceptions"
  },
  {
    "id": "variable",
    "title": "Переменная",
    "category": "concepts",
    "summary": "Имя, связанное с объектом. Через имя можно обратиться к значению; последующее присваивание может связать имя с другим объектом.",
    "example": "count = 2\ncount = \"два\"\nprint(count)",
    "expectedOutput": "два",
    "details": [
      "В Python имя само по себе не хранит навсегда заданный тип: тип есть у объекта.",
      "Разные имена могут ссылаться на один изменяемый объект; это не создаёт независимые копии."
    ],
    "aliases": [
      "имя",
      "значение переменной",
      "переприсваивание"
    ],
    "relatedIds": [
      "assign",
      "reference",
      "type"
    ],
    "lessons": [
      {
        "moduleId": 1,
        "lessonId": "v-concept"
      }
    ],
    "moduleIds": [
      1
    ],
    "sourceKey": "control"
  },
  {
    "id": "argument",
    "title": "Аргумент",
    "category": "concepts",
    "summary": "Значение, передаваемое функции при вызове. Аргумент может быть позиционным или именованным.",
    "example": "def label(text):\n    print(text)\n\nlabel(text=\"Архив\")",
    "expectedOutput": "Архив",
    "details": [
      "В вызове label(text=\"Архив\") строка — передаваемый аргумент, а text — имя параметра.",
      "Именованный аргумент связывается по имени параметра, позиционный — по месту. Число и имена аргументов должны соответствовать определению функции."
    ],
    "aliases": [
      "аргументы",
      "позиционный аргумент",
      "именованный аргумент"
    ],
    "relatedIds": [
      "parameter",
      "call",
      "type-error"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-arguments"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "parameter",
    "title": "Параметр",
    "category": "concepts",
    "summary": "Имя в определении функции, которое при вызове связывается с переданным аргументом или значением по умолчанию.",
    "example": "def square(side):\n    return side * side\n\nprint(square(6))",
    "expectedOutput": "36",
    "details": [
      "В def square(side) имя side — параметр; в square(6) число 6 — аргумент.",
      "Параметры обычной функции являются локальными именами её вызова."
    ],
    "aliases": [
      "параметры",
      "формальный параметр"
    ],
    "relatedIds": [
      "argument",
      "scope",
      "defaults"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-params"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "function",
    "title": "Функция",
    "category": "concepts",
    "summary": "Вызываемый объект, объединяющий действия. Пользовательскую функцию определяют через def и запускают вызовом со скобками.",
    "example": "def wave():\n    return \"Привет\"\n\nprint(wave())",
    "expectedOutput": "Привет",
    "details": [
      "Определение создаёт функцию, вызов выполняет её тело. Обычное завершение без явного return возвращает None.",
      "Функция может печатать и возвращать значение; это разные каналы."
    ],
    "aliases": [
      "функция",
      "подпрограмма"
    ],
    "relatedIds": [
      "def",
      "call",
      "return",
      "print"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-purpose"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "call",
    "title": "Вызов функции",
    "category": "concepts",
    "summary": "Вычисление выражения вида name(...), которое передаёт аргументы вызываемому объекту и получает его результат.",
    "example": "def double(x):\n    return x * 2\n\nvalue = double(7)\nprint(value)",
    "expectedOutput": "14",
    "details": [
      "Запись double без скобок лишь обращается к объекту функции, а не вызывает его.",
      "Имя должно быть доступно к моменту выполнения вызова. Результат можно сохранить, передать дальше или проигнорировать."
    ],
    "aliases": [
      "вызов",
      "скобки функции",
      "запуск функции"
    ],
    "relatedIds": [
      "function",
      "argument",
      "return-value"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-call"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "return-value",
    "title": "Возвращаемое значение",
    "category": "concepts",
    "summary": "Объект, которым становится выражение вызова функции после её завершения. Может использоваться в другом выражении или присваивании.",
    "example": "def next_number(n):\n    return n + 1\n\nprint(next_number(8) * 2)",
    "expectedOutput": "18",
    "details": [
      "Возвращаемое значение не обязано автоматически появляться на экране.",
      "Если обычная функция заканчивается без явного результата, значением вызова будет None."
    ],
    "aliases": [
      "результат функции",
      "результат вызова"
    ],
    "relatedIds": [
      "return",
      "none",
      "print"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-return"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "scope",
    "title": "Локальная область видимости",
    "category": "concepts",
    "summary": "Вызов обычной функции создаёт свои локальные имена: параметры и имена, которым присваивают значения в её теле. Эти имена не становятся автоматически доступны снаружи.",
    "example": "value = 4\ndef show():\n    value = 9\n    print(value)\n\nshow()\nprint(value)",
    "expectedOutput": "9\n4",
    "details": [
      "Чтение глобального имени и присваивание локальному — разные действия. Присваивание внутри функции обычно делает имя локальным во всём теле.",
      "global/nonlocal меняют правила связывания имён, но относятся к дополнительным темам. Передать параметр и вернуть результат часто проще."
    ],
    "aliases": [
      "область видимости",
      "локальные переменные",
      "глобальные переменные",
      "пространство имён"
    ],
    "relatedIds": [
      "parameter",
      "variable",
      "unbound-local-error",
      "name-error"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-scope"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  },
  {
    "id": "iteration",
    "title": "Итерация",
    "category": "concepts",
    "summary": "Один проход тела цикла. Повторение проверки условия и выполнение тела — связанные, но разные действия.",
    "example": "for x in [3, 8]:\n    print(x)",
    "expectedOutput": "3\n8",
    "details": [
      "В этом примере два прохода. Пустая последовательность даст ноль проходов.",
      "continue пропускает остаток текущего прохода, break завершает цикл."
    ],
    "aliases": [
      "проход",
      "повторение",
      "итерируемый объект",
      "итератор"
    ],
    "relatedIds": [
      "for",
      "while",
      "continue"
    ],
    "lessons": [
      {
        "moduleId": 5,
        "lessonId": "loop-intro"
      }
    ],
    "moduleIds": [
      5
    ],
    "sourceKey": "control"
  },
  {
    "id": "index",
    "title": "Индекс",
    "category": "concepts",
    "summary": "Целочисленная позиция элемента последовательности. Первый элемент имеет индекс 0; -1 обозначает последний, если последовательность непуста.",
    "example": "items = [\"Север\", \"Юг\"]\nprint(items[0])\nprint(items[-1])",
    "expectedOutput": "Север\nЮг",
    "details": [
      "При длине n допустимы неотрицательные индексы от 0 до n - 1 и отрицательные от -n до -1.",
      "Индекс отличается от значения элемента и от длины списка."
    ],
    "aliases": [
      "номер элемента",
      "индексация",
      "отрицательный индекс",
      "последний индекс"
    ],
    "relatedIds": [
      "len",
      "index-error",
      "slice"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-index"
      },
      {
        "moduleId": 6,
        "lessonId": "list-negative"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "control"
  },
  {
    "id": "slice",
    "title": "Срез",
    "category": "concepts",
    "summary": "Выбор части последовательности записью items[start:stop:step]. Граница stop не включается.",
    "example": "items = [10, 20, 30, 40]\nprint(items[1:3])",
    "expectedOutput": "[20, 30]",
    "details": [
      "Пропущенные границы выбираются с учётом направления шага. Нулевой шаг недопустим.",
      "Срез списка создаёт новый внешний список, но копия поверхностная. Слишком далёкие границы ограничиваются длиной."
    ],
    "aliases": [
      "срезы",
      "часть списка",
      "start stop step",
      "[:]"
    ],
    "relatedIds": [
      "index",
      "copy",
      "list"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-slice"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "control"
  },
  {
    "id": "mutable",
    "title": "Изменяемый объект",
    "category": "concepts",
    "summary": "Объект, чьё содержимое можно менять, сохраняя его идентичность. Список изменяем; числа и строки — нет.",
    "example": "a = [1]\nb = a\na.append(2)\nprint(b)",
    "expectedOutput": "[1, 2]",
    "details": [
      "Оба имени в примере ссылаются на один список. Изменение видно через каждое имя.",
      "Переприсваивание a = [3] связывает a с другим списком и само по себе не меняет прежний список у b."
    ],
    "aliases": [
      "изменяемость",
      "мутация",
      "изменение списка"
    ],
    "relatedIds": [
      "reference",
      "assign",
      "copy",
      "list"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-change"
      },
      {
        "moduleId": 6,
        "lessonId": "list-relations"
      }
    ],
    "moduleIds": [
      6
    ],
    "sourceKey": "control"
  },
  {
    "id": "reference",
    "title": "Ссылка на объект",
    "category": "concepts",
    "summary": "Связь имени или элемента контейнера с объектом. Присваивание другого имени само по себе не копирует объект.",
    "example": "a = [5]\nb = a\nprint(a is b)\nc = a.copy()\nprint(a is c)",
    "expectedOutput": "True\nFalse",
    "details": [
      "Ссылку удобно представлять как стрелку на схеме; имена L1 в учебнике не являются реальными адресами памяти.",
      "Поверхностная копия создаёт новый внешний контейнер, но сохраняет ссылки на вложенные объекты."
    ],
    "aliases": [
      "общая ссылка",
      "псевдоним",
      "два имени",
      "ссылки"
    ],
    "relatedIds": [
      "is",
      "copy",
      "mutable"
    ],
    "lessons": [
      {
        "moduleId": 6,
        "lessonId": "list-relations"
      },
      {
        "moduleId": 1,
        "lessonId": "v-concept"
      }
    ],
    "moduleIds": [
      6,
      1
    ],
    "sourceKey": "control"
  },
  {
    "id": "defaults",
    "title": "Значение параметра по умолчанию",
    "category": "concepts",
    "summary": "Объект, который будет использован для параметра, если соответствующий аргумент не передан при вызове.",
    "example": "def greet(name=\"гость\"):\n    return \"Здравствуйте, \" + name\n\nprint(greet())",
    "expectedOutput": "Здравствуйте, гость",
    "details": [
      "Выражение значения по умолчанию вычисляется при выполнении def, а не заново при каждом вызове.",
      "Изменяемый список по умолчанию может накапливать изменения между вызовами. Для нового списка на каждый вызов часто используют None и создают список внутри функции."
    ],
    "aliases": [
      "значение по умолчанию",
      "default",
      "необязательный параметр"
    ],
    "relatedIds": [
      "parameter",
      "argument",
      "mutable",
      "none"
    ],
    "lessons": [
      {
        "moduleId": 7,
        "lessonId": "fn-defaults"
      }
    ],
    "moduleIds": [
      7
    ],
    "sourceKey": "control"
  }
];
