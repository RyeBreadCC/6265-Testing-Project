describe('Duolingo Multiple-Choice Lesson Flow', () => {
  // Maps known multiple-choice prompts to their expected Spanish translations
  const QA_BANK: Record<string, string> = {
    'Which one of these is "the apple"?': 'la manzana',
    'Which one of these is "the boy"?': 'el niño',
    'Which one of these is "the woman"?': 'la mujer',
  };

  // Resolves the correct answer for a given question prompt (handles exact or partial matches)
  const getCorrectAnswer = (questionText: string): string | null => {
    if (QA_BANK[questionText]) return QA_BANK[questionText];
    if (questionText.includes('"the apple"')) return 'la manzana';
    if (questionText.includes('"the boy"')) return 'el niño';
    if (questionText.includes('"the woman"')) return 'la mujer';
    return null;
  };

  // Clicks both the choice tile container and inner text label to bypass overlapping layout elements
  const clickChoiceTile = (optionText: string): void => {
    const flexiblePattern = optionText.replace(/n|ñ/gi, '[nñ]');
    cy.contains(new RegExp(`^${flexiblePattern}$`, 'i'))
      .should('be.visible')
      .then(($el) => {
        cy.wrap($el).parent().click({ force: true });
        cy.wrap($el).click({ force: true });
      });
  };

  // Measures the rendered pixel width of the inner progress bar fill to track lesson advancement
  const getProgressFillWidth = ($progressbar: JQuery<HTMLElement>): number => {
    const innerBar = $progressbar.children().first();
    return innerBar.length > 0
      ? innerBar[0].getBoundingClientRect().width
      : $progressbar[0].getBoundingClientRect().width;
  };

  beforeEach(() => {
    // Bypass language selection onboarding and load a fresh lesson
    cy.selectLanguage('en', { skipUI: true });
    cy.visit('/lesson');
    cy.get('body').should('be.visible');

    // Record the initial progress bar width before answering any questions
    cy.get('[role="progressbar"]')
      .should('be.visible')
      .then(($bar) => {
        cy.wrap(getProgressFillWidth($bar)).as('initialProgressWidth');
      });
  });

  it('selects the correct tile, shows the green success banner, and advances the progress bar', () => {
    cy.contains('Which one of these is')
      .invoke('text')
      .then((promptText: string) => {
        const cleanPrompt = promptText.trim();
        const correctAnswer = getCorrectAnswer(cleanPrompt);

        expect(correctAnswer, `Found answer for: ${cleanPrompt}`).to.not.be.null;

        // 1. Select the correct multiple-choice tile and submit
        clickChoiceTile(correctAnswer!);
        cy.contains('button', 'Check').should('not.be.disabled').click();

        // 2. Verify the green success feedback banner renders
        cy.contains('Good job!')
          .should('be.visible')
          .parents()
          .filter((_, el) => {
            const classes = el.className || '';
            const bgColor = window.getComputedStyle(el).backgroundColor;
            return (
              classes.includes('green') ||
              classes.includes('emerald') ||
              bgColor === 'rgb(215, 255, 184)'
            );
          })
          .should('have.length.greaterThan', 0);

        // 3. Advance to the next exercise and assert the progress bar width increased
        cy.wait(500);
        cy.contains(/continue/i).should('be.visible').click({ force: true });

        cy.get<number>('@initialProgressWidth').then((initialWidth) => {
          cy.get('[role="progressbar"]').should(($bar) => {
            const updatedWidth = getProgressFillWidth($bar);
            expect(updatedWidth).to.be.greaterThan(initialWidth);
          });
        });
      });
  });

  it('selects an incorrect tile, shows the red error banner with solution, and re-queues the question', () => {
    cy.contains('Which one of these is')
      .invoke('text')
      .then((promptText: string) => {
        const cleanPrompt = promptText.trim();
        const correctAnswer = getCorrectAnswer(cleanPrompt);

        expect(correctAnswer, `Found answer for: ${cleanPrompt}`).to.not.be.null;

        // Pick an option that does not match the correct answer
        const wrongChoice = ['la manzana', 'el niño', 'la mujer'].find(
          (option) => option.toLowerCase() !== correctAnswer!.toLowerCase()
        );

        expect(wrongChoice, 'Found an incorrect option to click').to.not.be.undefined;

        // 1. Select the incorrect tile and submit
        clickChoiceTile(wrongChoice!);
        cy.contains('button', 'Check').should('not.be.disabled').click();

        // 2. Verify the red error banner displays the correct solution
        cy.contains('Correct solution:')
          .should('be.visible')
          .parents()
          .filter((_, el) => {
            const classes = el.className || '';
            const bgColor = window.getComputedStyle(el).backgroundColor;
            return (
              classes.includes('red') ||
              classes.includes('rose') ||
              bgColor === 'rgb(255, 223, 224)'
            );
          })
          .should('have.length.greaterThan', 0)
          .first()
          .should('contain.text', correctAnswer!);

        // 3. Confirm the progress bar did not advance on an incorrect answer
        cy.get<number>('@initialProgressWidth').then((initialWidth) => {
          cy.get('[role="progressbar"]').should(($bar) => {
            const currentWidth = getProgressFillWidth($bar);
            expect(currentWidth).to.equal(initialWidth);
          });
        });

        // 4. Dismiss the error banner and step through remaining challenges to verify re-queuing
        cy.wait(500);
        cy.contains(/continue/i).should('be.visible').click({ force: true });

        const checkForRequeuedQuestion = (steps = 0): void => {
          if (steps > 10) {
            throw new Error('The missed question did not reappear before the lesson ended.');
          }

          cy.wait(800);
          cy.get('body').then(($body) => {
            const bodyText = $body.text();

            // Stop and pass once the original missed question reappears in the queue
            if (bodyText.includes(cleanPrompt)) {
              cy.contains(cleanPrompt).should('be.visible');
              return;
            }

            // Otherwise complete the active challenge (multiple-choice or word-builder) to move forward
            const knownAnswer = getCorrectAnswer(bodyText);
            if (knownAnswer) {
              clickChoiceTile(knownAnswer);
            } else {
              cy.get('button, [role="button"]')
                .filter((_, el) => {
                  const txt = (el.textContent || '').trim();
                  return txt.length > 0 && !/^(check|continue|quit|skip)$/i.test(txt);
                })
                .first()
                .then(($tile) => {
                  cy.wrap($tile).parent().click({ force: true });
                  cy.wrap($tile).click({ force: true });
                });
            }

            cy.contains('button', 'Check').should('not.be.disabled').click();
            cy.wait(500);
            cy.contains(/continue/i).should('be.visible').click({ force: true });
            checkForRequeuedQuestion(steps + 1);
          });
        };

        checkForRequeuedQuestion();
      });
  });
});
