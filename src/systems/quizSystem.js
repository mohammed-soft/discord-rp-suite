const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const config = require('../config/config.js');

const quizConfig = config.QUIZ || {
    ENABLED: true,
    CHANNEL_ID: '',
    QUESTIONS: [
        {
            question: 'ما هو اسم السيرفر؟',
            options: ['Discord RP Suite', 'RP Community', 'FiveM', 'GTA'],
            correct: 0,
            points: 5
        },
        {
            question: 'كم عدد الرتب الأساسية؟',
            options: ['3', '5', '7', '10'],
            correct: 1,
            points: 10
        }
    ],
    TIME_LIMIT: 30, // seconds
    WINNER_ROLE_ID: '',
    REWARD_POINTS: 10
};

const activeQuizzes = new Map();

async function startQuiz(channel) {
    if (!quizConfig.ENABLED) return;
    if (activeQuizzes.has(channel.id)) {
        await channel.send('❌ يوجد كويز نشط بالفعل في هذه القناة!');
        return;
    }

    const question = quizConfig.QUESTIONS[Math.floor(Math.random() * quizConfig.QUESTIONS.length)];
    const quizId = Date.now();
    
    const embed = new EmbedBuilder()
        .setTitle('🎯 **كويز سريع**')
        .setDescription(question.question)
        .setColor('#5C623C')
        .addFields(
            { name: '⏱️ الوقت', value: `${quizConfig.TIME_LIMIT} ثانية`, inline: true },
            { name: '🎁 النقاط', value: `${question.points}`, inline: true }
        )
        .setFooter({ text: 'Discord RP Suite • Quiz System' })
        .setTimestamp();

    const row = new ActionRowBuilder();
    question.options.forEach((option, index) => {
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`quiz_${quizId}_${index}`)
                .setLabel(option)
                .setStyle(ButtonStyle.Primary)
        );
    });

    const message = await channel.send({ embeds: [embed], components: [row] });
    
    activeQuizzes.set(channel.id, {
        quizId,
        question,
        messageId: message.id,
        participants: new Set(),
        endTime: Date.now() + (quizConfig.TIME_LIMIT * 1000)
    });

    // Set up collector
    const collector = message.createMessageComponentCollector({
        componentType: ComponentType.Button,
        time: quizConfig.TIME_LIMIT * 1000
    });

    collector.on('collect', async (interaction) => {
        const quiz = activeQuizzes.get(channel.id);
        if (!quiz) return;

        if (quiz.participants.has(interaction.user.id)) {
            await interaction.reply({ content: '❌ لقد أجبت بالفعل!', ephemeral: true });
            return;
        }

        quiz.participants.add(interaction.user.id);
        const selectedOption = parseInt(interaction.customId.split('_')[2]);

        if (selectedOption === question.correct) {
            // Correct answer
            await interaction.reply({ content: '✅ إجابة صحيحة!', ephemeral: true });
            
            // Give points
            try {
                const { addPoints } = require('./staffSystem');
                await addPoints(interaction.user.id, question.points, {
                    client: interaction.client,
                    guildId: interaction.guild.id,
                    actorId: interaction.user.id,
                    reason: 'كويز صحيح'
                });
            } catch (e) {}

            // Give winner role if configured
            if (quizConfig.WINNER_ROLE_ID) {
                try {
                    await interaction.member.roles.add(quizConfig.WINNER_ROLE_ID);
                } catch (e) {}
            }

            // End quiz
            collector.stop();
            activeQuizzes.delete(channel.id);

            const winEmbed = new EmbedBuilder()
                .setTitle('**فائز الكويز**')
                .setDescription(`الفائز: ${interaction.user}`)
                .setColor('#2ECC71')
                .addFields(
                    { name: '✅ الإجابة الصحيحة', value: question.options[question.correct], inline: true },
                    { name: '🎁 النقاط المكتسبة', value: `${question.points}`, inline: true }
                )
                .setFooter({ text: 'Discord RP Suite • Quiz System' })
                .setTimestamp();

            await message.edit({ embeds: [winEmbed], components: [] });
        } else {
            // Wrong answer
            await interaction.reply({ content: '❌ إجابة خاطئة!', ephemeral: true });
        }
    });

    collector.on('end', async (collected, reason) => {
        if (reason === 'time') {
            activeQuizzes.delete(channel.id);
            
            const timeoutEmbed = new EmbedBuilder()
                .setTitle('⏱️ **انتهى وقت الكويز**')
                .setDescription(`الإجابة الصحيحة: ${question.options[question.correct]}`)
                .setColor('#E74C3C')
                .setFooter({ text: 'Discord RP Suite • Quiz System' })
                .setTimestamp();

            await message.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
        }
    });
}

async function handleQuizCommand(interaction) {
    if (!quizConfig.ENABLED) {
        return interaction.reply({ content: '❌ نظام الكويز معطل حالياً.', ephemeral: true });
    }

    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await startQuiz(channel);
    await interaction.reply({ content: `✅ تم بدء الكويز في ${channel}`, ephemeral: true });
}

module.exports = { startQuiz, handleQuizCommand };