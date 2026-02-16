<?php

namespace App\Enums;

enum DependencyType: string
{
    case FinishToStart = 'finish_to_start';
    case StartToStart = 'start_to_start';
}
